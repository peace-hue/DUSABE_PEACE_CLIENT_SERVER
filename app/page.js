
import IrrigationForms from "./Components/IrrigationForms";

export const dynamic = "force-dynamic";

const API_URL = "http://127.0.0.1:8001/api";

async function getDashboardData() {
  const [plotsResponse, logsResponse] = await Promise.all([
    fetch(`${API_URL}/plots/`, { cache: "no-store" }),
    fetch(`${API_URL}/water-logs/`, { cache: "no-store" }),
  ]);

  if (!plotsResponse.ok || !logsResponse.ok) {
    throw new Error("Could not load dashboard data. Check your Django server.");
  }

  const plotsData = await plotsResponse.json();
  const logsData = await logsResponse.json();

  return {
    plots: plotsData.results || [],
    logs: logsData.results || [],
  };
}

function formatDate(date) {
  return new Intl.DateTimeFormat("en", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export default async function Home() {
  let plots = [];
  let logs = [];
  let error = "";

  try {
    const data = await getDashboardData();
    plots = data.plots;
    logs = data.logs;
  } catch (err) {
    error = err.message;
  }

  const totalWater = logs.reduce(
    (total, log) => total + Number(log.litres),
    0
  );

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="/">
          <div className="brand-icon">🌱</div>
          <div>
            <h2>AgriFlow</h2>
            <span>SMART FARM MANAGEMENT</span>
          </div>
        </a>

        <div className="sidebar-section">
          <p className="nav-heading">WORKSPACE</p>
          <nav className="navigation">
            <a className="nav-link active" href="/">
              <span className="nav-icon">⌂</span>
              Dashboard
            </a>
            <a className="nav-link" href="#plots">
              <span className="nav-icon">▦</span>
              Farm Plots
            </a>
            <a className="nav-link" href="#logs">
              <span className="nav-icon">◷</span>
              Water Records
            </a>
            <a className="nav-link" href="#analytics">
              <span className="nav-icon">▥</span>
              Analytics
            </a>
          </nav>
        </div>

        <div className="sidebar-note">
          <div className="sidebar-note-icon">💧</div>
          <h3>Smart irrigation</h3>
          <p>Track water consumption and manage your farm efficiently.</p>
        </div>

        <div className="sidebar-bottom">
          <div className="farmer-avatar">F</div>
          <div className="farmer-details">
            <strong>Farmer Account</strong>
            <span>Farm Manager</span>
          </div>
          <span className="profile-menu">•••</span>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="breadcrumb">WORKSPACE / DASHBOARD</p>
            <h1>Farm Overview</h1>
          </div>
          <div className="topbar-right">
            <div className="date-display">
              <span className="date-icon">▣</span>
              {formatDate(new Date())}
            </div>
            <div className="system-status">
              <span className="online-dot"></span>
              System Online
            </div>
          </div>
        </header>

        <section className="welcome-banner">
          <div className="welcome-content">
            <span className="banner-label">AGRICULTURE MANAGEMENT PLATFORM</span>
            <h2>Welcome back, Farmer!</h2>
            <p>
              Manage your farm plots, monitor irrigation and make
              smarter water management decisions.
            </p>
            <a href="#forms" className="banner-button">
              Manage your farm <span>→</span>
            </a>
          </div>
          <div className="welcome-art" aria-hidden="true">
            <div className="art-circle"></div>
            <span className="art-leaf leaf-one">🌿</span>
            <span className="art-leaf leaf-two">🌱</span>
            <span className="art-water">💧</span>
          </div>
        </section>

        {error ? (
          <section className="error-message">
            <h2>Unable to load dashboard</h2>
            <p>{error}</p>
            <p>Please make sure Django is running on port 8001.</p>
          </section>
        ) : (
          <>
            <section className="section-block">
              <div className="section-title-row">
                <div>
                  <span className="eyebrow">AT A GLANCE</span>
                  <h2>Farm Statistics</h2>
                  <p>Your farm activity summary</p>
                </div>
              </div>

              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-top">
                    <div className="stat-icon green">▦</div>
                    <span className="stat-label">FARM PLOTS</span>
                  </div>
                  <h2>{plots.length}</h2>
                  <p>Registered farm plots</p>
                  <div className="stat-bottom">Your registered land</div>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <div className="stat-icon blue">💧</div>
                    <span className="stat-label">WATER CONSUMPTION</span>
                  </div>
                  <h2>{totalWater.toLocaleString()} <small>L</small></h2>
                  <p>Total recorded water usage</p>
                  <div className="stat-bottom">Across recorded entries</div>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <div className="stat-icon orange">◷</div>
                    <span className="stat-label">WATER RECORDS</span>
                  </div>
                  <h2>{logs.length}</h2>
                  <p>Recorded irrigation entries</p>
                  <div className="stat-bottom">Your irrigation history</div>
                </div>
              </div>
            </section>

            <section className="section-block" id="forms">
              <div className="section-title-row">
                <div>
                  <span className="eyebrow">FARM MANAGEMENT</span>
                  <h2>Manage Your Farm</h2>
                  <p>Add land and record your irrigation activities.</p>
                </div>
              </div>
              <IrrigationForms plots={plots} />
            </section>

            <section className="content-card data-card" id="plots">
              <div className="section-heading">
                <div>
                  <span className="eyebrow">YOUR AGRICULTURAL LAND</span>
                  <h2>Farm Plots</h2>
                  <p>Overview of your registered agricultural plots.</p>
                </div>
                <span className="count-badge">{plots.length} plots</span>
              </div>

              {plots.length === 0 ? (
                <div className="empty-state">
                  <span>🌱</span>
                  <strong>No farm plots yet</strong>
                  <p>Add your first farm plot using the form above.</p>
                </div>
              ) : (
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>Plot ID</th>
                        <th>Plot Name</th>
                        <th>Land Size</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {plots.map((plot) => (
                        <tr key={plot.id}>
                          <td className="muted-cell">#{plot.id}</td>
                          <td>
                            <div className="plot-name-cell">
                              <span className="table-avatar">🌿</span>
                              <strong>{plot.name}</strong>
                            </div>
                          </td>
                          <td>{plot.size_ha} ha</td>
                          <td><span className="status-badge">Active</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className="content-card data-card" id="logs">
              <div className="section-heading">
                <div>
                  <span className="eyebrow">IRRIGATION HISTORY</span>
                  <h2>Water Records</h2>
                  <p>Monitor water used across your farm plots.</p>
                </div>
                <span className="count-badge">{logs.length} records</span>
              </div>

              {logs.length === 0 ? (
                <div className="empty-state">
                  <span>💧</span>
                  <strong>No water records yet</strong>
                  <p>Use the form above to record your first irrigation.</p>
                </div>
              ) : (
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>Record ID</th>
                        <th>Plot</th>
                        <th>Water Used</th>
                        <th>Record Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {logs.map((log) => (
                        <tr key={log.id}>
                          <td className="muted-cell">#{log.id}</td>
                          <td>Plot #{log.plot}</td>
                          <td><strong>{Number(log.litres).toLocaleString()} L</strong></td>
                          <td>{log.log_date}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className="analytics-placeholder" id="analytics">
              <div>
                <span className="eyebrow">INSIGHTS</span>
                <h2>Water Usage Analytics</h2>
                <p>
                  Your irrigation records are ready for analysis.
                  The weekly water-usage chart will be added in the
                  analytics step.
                </p>
              </div>
              <div className="analytics-icon">▥</div>
            </section>

            <footer className="dashboard-footer">
              <span>© 2026 AgriFlow · Irrigation Water Usage System</span>
              <span>Growing smarter, managing water better.</span>
            </footer>
          </>
        )}
      </main>
    </div>
  );
}
