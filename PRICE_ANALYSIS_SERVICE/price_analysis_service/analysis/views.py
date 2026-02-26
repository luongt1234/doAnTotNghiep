from django.shortcuts import render

# Create your views here.
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .services import PricePredictionService

class ProductAnalysisView(APIView):
    def get(self, request):
        # ĐỔI: Lấy tham số 'id' thay vì 'name'
        product_id = request.query_params.get('id')
        
        if not product_id:
            return Response(
                {"error": "Thiếu tham số ID sản phẩm (?id=...)"}, 
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            # Gọi Service với ID
            result = PricePredictionService.predict_next_4_weeks(product_id)
            
            if result is None:
                return Response(
                    {"message": "Sản phẩm này chưa có đủ dữ liệu lịch sử giao dịch để phân tích."}, 
                    status=status.HTTP_404_NOT_FOUND
                )
                
            return Response(result, status=status.HTTP_200_OK)

        except Exception as e:
            return Response(
                {"error": str(e)}, 
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )