
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function IrrigationForms({ plots }) {
  const router = useRouter();

  const [plotName, setPlotName] = useState("");
  const [plotSize, setPlotSize] = useState("");

  const [selectedPlot, setSelectedPlot] = useState("");
  const [litres, setLitres] = useState("");
  const [logDate, setLogDate] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function addPlot(event) {
    event.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/plots/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: plotName,
          size_ha: plotSize,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(JSON.stringify(data));
      }

      setPlotName("");
      setPlotSize("");
      setMessage("Farm plot added successfully!");
      router.refresh();
    } catch (err) {
      setError(`Could not add plot: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }

  async function addWaterLog(event) {
    event.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/water-logs/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plot: Number(selectedPlot),
          litres: Number(litres),
          log_date: logDate,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(JSON.stringify(data));
      }

      setSelectedPlot("");
      setLitres("");
      setLogDate("");
      setMessage("Water record added successfully!");
      router.refresh();
    } catch (err) {
      setError(`Could not add water record: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="forms-grid">
      <div className="content-card form-card">
        <div className="section-heading">
          <div>
            <h2>Add Farm Plot</h2>
            <p>Register a new agricultural plot.</p>
          </div>
          <span className="form-icon">🌱</span>
        </div>

        <form onSubmit={addPlot}>
          <label htmlFor="plotName">Plot Name</label>
          <input
            id="plotName"
            type="text"
            placeholder="Example: MAIZE Field"
            value={plotName}
            onChange={(event) => setPlotName(event.target.value)}
            required
          />

          <label htmlFor="plotSize">Land Size (hectares)</label>
          <input
            id="plotSize"
            type="number"
            min="0.01"
            step="0.01"
            placeholder="Example: 2.50"
            value={plotSize}
            onChange={(event) => setPlotSize(event.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Saving..." : "+ Add Plot"}
          </button>
        </form>
      </div>

      <div className="content-card form-card">
        <div className="section-heading">
          <div>
            <h2>Add Water Record</h2>
            <p>Record water used for irrigation.</p>
          </div>
          <span className="form-icon">💧</span>
        </div>

        <form onSubmit={addWaterLog}>
          <label htmlFor="selectedPlot">Select Farm Plot</label>
          <select
            id="selectedPlot"
            value={selectedPlot}
            onChange={(event) => setSelectedPlot(event.target.value)}
            required
          >
            <option value="">Choose a plot</option>
            {plots.map((plot) => (
              <option key={plot.id} value={plot.id}>
                {plot.name}
              </option>
            ))}
          </select>

          <label htmlFor="litres">Water Used (litres)</label>
          <input
            id="litres"
            type="number"
            min="1"
            step="1"
            placeholder="Example: 500"
            value={litres}
            onChange={(event) => setLitres(event.target.value)}
            required
          />

          <label htmlFor="logDate">Record Date</label>
          <input
            id="logDate"
            type="date"
            value={logDate}
            onChange={(event) => setLogDate(event.target.value)}
            required
          />

          <button type="submit" disabled={loading || plots.length === 0}>
            {loading ? "Saving..." : "+ Add Water Record"}
          </button>

          {plots.length === 0 && (
            <p className="form-hint">Add a farm plot before recording water usage.</p>
          )}
        </form>
      </div>

      {message && <p className="form-success">{message}</p>}
      {error && <p className="form-error">{error}</p>}
    </section>
  );
}
