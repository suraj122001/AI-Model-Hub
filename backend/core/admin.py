from django.contrib import admin

from .models import (
    Provider,
    Category,
    AIModel,
    PricingRecord,
    BenchmarkResult,
    DataSource
)


@admin.register(Provider)
class ProviderAdmin(admin.ModelAdmin):

    list_display = ('name', 'website', 'is_active')

    search_fields = ('name',)

    prepopulated_fields = {'slug': ('name',)}


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):

    list_display = ('name', 'slug')

    search_fields = ('name',)

    prepopulated_fields = {'slug': ('name',)}


@admin.register(AIModel)
class AIModelAdmin(admin.ModelAdmin):

    list_display = (
        'name',
        'provider',
        'model_type',
        'supports_api',
        'is_active'
    )

    list_filter = (
        'provider',
        'model_type',
        'supports_api',
        'is_active'
    )

    search_fields = (
        'name',
        'model_identifier',
        'provider__name'
    )

    filter_horizontal = ('categories',)

    prepopulated_fields = {'slug': ('name',)}


@admin.register(PricingRecord)
class PricingRecordAdmin(admin.ModelAdmin):

    list_display = (
        'model',
        'billing_unit',
        'price',
        'currency',
        'effective_from'
    )

    list_filter = ('billing_unit', 'currency')


@admin.register(BenchmarkResult)
class BenchmarkResultAdmin(admin.ModelAdmin):

    list_display = (
        'model',
        'benchmark_name',
        'score',
        'score_unit',
        'result_type'
    )

    list_filter = ('result_type',)


@admin.register(DataSource)
class DataSourceAdmin(admin.ModelAdmin):

    list_display = (
        'name',
        'source_url',
        'is_active'
    )

    search_fields = ('name',)
