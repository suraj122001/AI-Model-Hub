
from django.urls import path
from . import views

urlpatterns = [
    path('providers/', views.ProviderListView.as_view(), name='providers'),
    path('categories/', views.CategoryListView.as_view(), name='categories'),
    path('models/', views.AIModelListView.as_view(), name='models'),
    path(
        'models/<int:pk>/',
        views.AIModelDetailView.as_view(),
        name='model-detail'
    ),
    path('pricing/', views.PricingRecordListView.as_view(), name='pricing'),
    path(
        'benchmarks/',
        views.BenchmarkResultListView.as_view(),
        name='benchmarks'
    ),
    path('data-sources/', views.DataSourceListView.as_view(), name='data-sources'),
    path(
        'dashboard/summary/',
        views.DashboardSummaryView.as_view(),
        name='dashboard-summary'
    ),
]
