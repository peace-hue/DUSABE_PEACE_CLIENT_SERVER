
from rest_framework import serializers
from .models import Plot, WaterLog


class PlotSerializer(serializers.ModelSerializer):
    class Meta:
        model = Plot
        fields = '__all__'


class WaterLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = WaterLog
        fields = '__all__'

    def validate_litres(self, value):
        if value <= 0:
            raise serializers.ValidationError(
                "Litres must be greater than zero."
            )
        return value

    def validate(self, data):
        plot = data.get(
            'plot',
            self.instance.plot if self.instance else None
        )
        log_date = data.get(
            'log_date',
            self.instance.log_date if self.instance else None
        )

        existing_log = WaterLog.objects.filter(
            plot=plot,
            log_date=log_date
        )

        if self.instance:
            existing_log = existing_log.exclude(pk=self.instance.pk)

        if existing_log.exists():
            raise serializers.ValidationError(
                "A water log already exists for this plot on this date."
            )

        return data
