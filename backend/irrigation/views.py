
from django.shortcuts import get_object_or_404
from django.db.models import Sum

from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from rest_framework.pagination import PageNumberPagination

from .models import Plot, WaterLog
from .serializers import PlotSerializer, WaterLogSerializer


# PAGINATION
class StandardPagination(PageNumberPagination):
    page_size = 5
    page_size_query_param = 'page_size'
    max_page_size = 20


def paginated_response(request, queryset, serializer_class):
    paginator = StandardPagination()
    page = paginator.paginate_queryset(queryset, request)
    serializer = serializer_class(page, many=True)
    return paginator.get_paginated_response(serializer.data)


# LIST AND CREATE PLOTS
@api_view(['GET', 'POST'])
def plots_list(request):

    if request.method == 'GET':
        ordering = request.query_params.get('ordering', 'id')

        allowed_ordering = [
            'id', 'name', 'size_ha',
            '-id', '-name', '-size_ha'
        ]

        if ordering not in allowed_ordering:
            ordering = 'id'

        plots = Plot.objects.all().order_by(ordering)

        return paginated_response(
            request, plots, PlotSerializer
        )

    serializer = PlotSerializer(data=request.data)

    if serializer.is_valid():
        serializer.save()
        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


# VIEW, UPDATE AND DELETE ONE PLOT
@api_view(['GET', 'PATCH', 'DELETE'])
def plot_detail(request, pk):

    plot = get_object_or_404(Plot, pk=pk)

    if request.method == 'GET':
        serializer = PlotSerializer(plot)
        return Response(serializer.data)

    if request.method == 'PATCH':
        serializer = PlotSerializer(
            plot,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    plot.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


# LIST AND CREATE WATER LOGS
@api_view(['GET', 'POST'])
def water_logs_list(request):

    if request.method == 'GET':
        ordering = request.query_params.get('ordering', 'id')

        allowed_ordering = [
            'id', 'litres', 'log_date',
            '-id', '-litres', '-log_date'
        ]

        if ordering not in allowed_ordering:
            ordering = 'id'

        logs = WaterLog.objects.all().order_by(ordering)

        return paginated_response(
            request, logs, WaterLogSerializer
        )

    serializer = WaterLogSerializer(data=request.data)

    if serializer.is_valid():
        serializer.save()
        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


# VIEW, UPDATE AND DELETE ONE WATER LOG
@api_view(['GET', 'PATCH', 'DELETE'])
def water_log_detail(request, pk):

    log = get_object_or_404(WaterLog, pk=pk)

    if request.method == 'GET':
        serializer = WaterLogSerializer(log)
        return Response(serializer.data)

    if request.method == 'PATCH':
        serializer = WaterLogSerializer(
            log,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    log.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


# PLOT ANALYTICS
@api_view(['GET'])
def plot_analytics(request):

    plots = Plot.objects.all()
    results = []

    for plot in plots:
        total_litres = WaterLog.objects.filter(
            plot=plot
        ).aggregate(total=Sum('litres'))['total'] or 0

        litres_per_hectare = (
            total_litres / plot.size_ha
            if plot.size_ha > 0
            else 0
        )

        results.append({
            'plot_id': plot.id,
            'plot_name': plot.name,
            'size_ha': plot.size_ha,
            'total_litres': total_litres,
            'litres_per_hectare': round(
                litres_per_hectare, 2
            )
        })

    return Response(results)
