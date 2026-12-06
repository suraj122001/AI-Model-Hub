
from rest_framework import generics
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import (
    Provider,
    Category,
    AIModel,
    PricingRecord,
    BenchmarkResult,
    DataSource
)

from .serializers import (
    ProviderSerializer,
    CategorySerializer,
    AIModelSerializer,
    AIModelDetailSerializer,
    PricingRecordSerializer,
    BenchmarkResultSerializer,
    DataSourceSerializer,
)


class ProviderListView(generics.ListAPIView):
    queryset = Provider.objects.filter(is_active=True)
    serializer_class = ProviderSerializer


class CategoryListView(generics.ListAPIView):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer


class AIModelListView(generics.ListAPIView):
    queryset = AIModel.objects.filter(is_active=True).select_related(
        'provider'
    ).prefetch_related('categories')
    serializer_class = AIModelSerializer



class AIModelDetailView(generics.RetrieveAPIView):
    queryset = (
        AIModel.objects
        .select_related('provider')
        .prefetch_related(
            'categories',
            'pricing_records',
            'benchmark_results'
        )
    )

    serializer_class = AIModelDetailSerializer




class PricingRecordListView(generics.ListAPIView):
    serializer_class = PricingRecordSerializer

    def get_queryset(self):
        queryset = PricingRecord.objects.select_related('model')

        model_id = self.request.query_params.get('model')

        if model_id:
            queryset = queryset.filter(model_id=model_id)

        return queryset



class BenchmarkResultListView(generics.ListAPIView):
    serializer_class = BenchmarkResultSerializer

    def get_queryset(self):
        queryset = BenchmarkResult.objects.select_related('model')

        model_id = self.request.query_params.get('model')

        if model_id:
            queryset = queryset.filter(model_id=model_id)

        return queryset



class DataSourceListView(generics.ListAPIView):
    queryset = DataSource.objects.filter(is_active=True)
    serializer_class = DataSourceSerializer


class DashboardSummaryView(APIView):
    def get(self, request):
        return Response({
            'total_providers': Provider.objects.filter(
                is_active=True
            ).count(),
            'total_categories': Category.objects.count(),
            'total_models': AIModel.objects.filter(
                is_active=True
            ).count(),
            'total_pricing_records': PricingRecord.objects.count(),
            'total_benchmarks': BenchmarkResult.objects.count(),
            'total_data_sources': DataSource.objects.filter(
                is_active=True
            ).count()
        })
