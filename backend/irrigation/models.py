
from django.db import models
from django.core.validators import MinValueValidator


class Plot(models.Model):
    name = models.CharField(max_length=150, null=False, blank=False)
    size_ha = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=False,
        validators=[MinValueValidator(0.01)]
    )

    def __str__(self):
        return self.name

    class Meta:
        db_table = "plots"
        ordering = ["name"]


class WaterLog(models.Model):
    plot = models.ForeignKey(
        Plot,
        on_delete=models.CASCADE,
        related_name="water_logs"
    )

    litres = models.PositiveIntegerField(
        null=False,
        validators=[MinValueValidator(1)]
    )

    log_date = models.DateField(null=False)

    def __str__(self):
        return f"{self.plot.name} - {self.litres} litres"

    class Meta:
        db_table = "water_logs"
        ordering = ["-log_date"]
        constraints = [
            models.UniqueConstraint(
                fields=["plot", "log_date"],
                name="unique_water_log_per_plot_per_day"
            ),
            models.CheckConstraint(
                condition=models.Q(litres__gt=0),
                name="water_litres_must_be_positive"
            ),
        ]
