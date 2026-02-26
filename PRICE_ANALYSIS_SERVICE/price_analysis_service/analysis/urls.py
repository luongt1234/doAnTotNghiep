from django.urls import path
from .views import ProductAnalysisView

urlpatterns = [
    # Đường dẫn sẽ là: http://localhost:8000/api/analysis/predict/
    path('predict/', ProductAnalysisView.as_view(), name='predict_price'),
]