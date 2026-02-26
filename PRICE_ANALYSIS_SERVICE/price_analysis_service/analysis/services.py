import pandas as pd
import numpy as np
from datetime import timedelta, datetime
from statsmodels.tsa.statespace.sarimax import SARIMAX
from statsmodels.tsa.holtwinters import ExponentialSmoothing

from .models import PriceDataset

class PricePredictionService:
    
    @staticmethod
    def predict_next_4_weeks(product_id):
        """
        Dự đoán giá bắt đầu từ thời điểm hiện tại, 
        tự động lấp đầy dữ liệu thiếu bằng dữ liệu quá khứ gần nhất.
        """

        queryset = PriceDataset.objects.filter(spc_id=product_id)\
                                       .values('ngay', 'gia_trung_binh_ngay', 'ten_san_pham')\
                                       .order_by('ngay')
        
        data = list(queryset)

        if len(data) < 2:
            return None

        product_name_display = data[0]['ten_san_pham']

        df = pd.DataFrame(data)
        df['ngay'] = pd.to_datetime(df['ngay'])
        df['gia_trung_binh_ngay'] = df['gia_trung_binh_ngay'].astype(float)
        df.set_index('ngay', inplace=True)

        df_weekly = df[['gia_trung_binh_ngay']].resample('W-SUN').mean()

        start_date = df_weekly.index[0]
        current_date = pd.Timestamp.now().normalize()

        if df_weekly.index[-1] < current_date:
            full_idx = pd.date_range(start=start_date, end=current_date, freq='W-SUN')
            df_weekly = df_weekly.reindex(full_idx)

        df_weekly['gia_trung_binh_ngay'] = df_weekly['gia_trung_binh_ngay'].ffill()

        df_weekly['gia_trung_binh_ngay'] = df_weekly['gia_trung_binh_ngay'].bfill()

        df_weekly['gia_lam_muot'] = df_weekly['gia_trung_binh_ngay'].rolling(window=3).mean()\
                                                                    .fillna(df_weekly['gia_trung_binh_ngay'])

        if len(df_weekly) < 4: 
            return None

        y_train = df_weekly['gia_lam_muot']
        y_train = y_train[y_train > 0]

        forecast_result = None

        try:
            model = ExponentialSmoothing(
                y_train,
                seasonal_periods=4,
                trend='add',
                seasonal='add',
                initialization_method='estimated'
            )
            model_fit = model.fit()
            forecast_result = model_fit.forecast(steps=4)

            
        except Exception as e:
            try:
                last_4_weeks = y_train.iloc[-4:].values
                avg_price = np.mean(last_4_weeks)

                trend = (y_train.iloc[-1] - y_train.iloc[-4]) / 4 if len(y_train) >=4 else 0

                forecast_result = pd.Series([
                    max(0, avg_price + trend * (i+1)) 
                    for i in range(4)
                ])
                
            except Exception as e2:
                return None

        if forecast_result is None or (forecast_result < 0).any():
            return None

        min_reasonable = y_train.min() * 0.7
        max_reasonable = y_train.max() * 1.3
        forecast_result = forecast_result.clip(lower=min_reasonable, upper=max_reasonable)

        predicted_prices = [max(0, round(p, -1)) for p in forecast_result]

        last_date_in_series = df_weekly.index[-1]

        pred_index = pd.date_range(start=last_date_in_series + timedelta(days=7), periods=4, freq='W-SUN')
        
        future_data = []
        for i, price in enumerate(predicted_prices):
            next_week_date = pred_index[i].date()
            future_data.append({
                'tuan': f"Tuần {next_week_date.isocalendar()[1]} ({next_week_date.year})",
                'ngay_cuoi_tuan': next_week_date.strftime('%Y-%m-%d'),
                'gia_du_doan': int(price)
            })

        start_price = y_train.iloc[0]
        end_price = y_train.iloc[-1]

        if start_price == 0:
            start_price = 1 
            
        price_change_percent = (end_price - start_price) / start_price
        
        if price_change_percent > 0.1: trend = "Tăng mạnh"
        elif price_change_percent > 0: trend = "Tăng nhẹ"
        elif price_change_percent < -0.1: trend = "Giảm mạnh"
        elif price_change_percent < 0: trend = "Giảm nhẹ"
        else: trend = "Ổn định"

        return {
            'id': product_id,
            'san_pham': product_name_display,
            'don_vi_thoi_gian': 'Tuan',
            'xu_huong': trend,
            'du_lieu_lich_su': [
                {
                    'ngay': index.strftime('%Y-%m-%d'), 
                    'gia': round(item, 0)
                }
                for index, item in y_train.iloc[-52:].items()
            ],
            'du_lieu_du_bao': future_data
        }