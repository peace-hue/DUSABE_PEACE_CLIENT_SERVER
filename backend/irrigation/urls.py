
from django.urls import path
from . import views

urlpatterns = [
    path('plots/', views.plots_list),
    path('plots/<int:pk>/', views.plot_detail),

    path('water-logs/', views.water_logs_list),
    path('water-logs/<int:pk>/', views.water_log_detail),

    path('analytics/', views.plot_analytics),
]
