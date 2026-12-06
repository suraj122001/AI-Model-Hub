
from rest_framework import serializers
from .models import (
    Provider,
    Category,
    AIModel,
    PricingRecord,
    BenchmarkResult,
    DataSource,
)


class ProviderSerializer(serializers.ModelSerializer):
    class Meta:
        model = Provider
        fields = '__all__'


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = '__all__'


class PricingRecordSerializer(serializers.ModelSerializer):
    model_name = serializers.CharField(
        source='model.name',
        read_only=True
    )

    class Meta:
        model = PricingRecord
        fields = '__all__'


class BenchmarkResultSerializer(serializers.ModelSerializer):
    model_name = serializers.CharField(
        source='model.name',
        read_only=True
    )

    class Meta:
        model = BenchmarkResult
        fields = '__all__'


class AIModelSerializer(serializers.ModelSerializer):
    provider_name = serializers.CharField(
        source='provider.name',
        read_only=True
    )

    categories = serializers.StringRelatedField(
        many=True,
        read_only=True
    )

    class Meta:
        model = AIModel
        fields = '__all__'


class AIModelDetailSerializer(AIModelSerializer):
    pricing_records = PricingRecordSerializer(
        many=True,
        read_only=True
    )

    benchmark_results = BenchmarkResultSerializer(
        many=True,
        read_only=True
    )

    class Meta(AIModelSerializer.Meta):
        fields = '__all__'


class DataSourceSerializer(serializers.ModelSerializer):
    class Meta:
        model = DataSource
        fields = '__all__'
