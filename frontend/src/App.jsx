import { useEffect, useState } from "react";
import axios from "axios";
import Auth from "./Auth";
import "./App.css";

const API = "http://localhost:8090/api";

const MENU = [
  { key: "dashboard", ico: "🏠", label: "Dashboard", title: "Dashboard", sub: "Municipal waste monitoring overview" },
  { key: "bins", ico: "🗑️", label: "Bin Monitoring", title: "Bin Monitoring", sub: "Register and track smart bins" },
  { key: "reports", ico: "📢", label: "Citizen Reports", title: "Citizen Reports", sub: "Complaints raised by the public" },
  { key: "collections", ico: "🚛", label: "Collections", title: "Waste Collections", sub: "Pickup records by collector" },
  { key: "routes", ico: "🗺️", label: "Routes", title: "Collection Routes", sub: "Vehicle routes and assignments" },
];

const Empty = ({ icon, text }) => (
  <div className="empty">
    <span>{icon}</span>
    <p>{text}</p>
  </div>
);

function App() {
  // ---- AUTH (new) ----
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem("swm_user");
    return saved ? JSON.parse(saved) : null;
  });

  const handleLogout = () => {
    localStorage.removeItem("swm_user");
    setCurrentUser(null);
  };
  // ---- end auth ----

  const [bins, setBins] = useState([]);
  const [reports, setReports] = useState([]);
  const [collections, setCollections] = useState([]);
  const [routes, setRoutes] = useState([]);

  const [activeModule, setActiveModule] = useState("dashboard");
  const [menuOpen, setMenuOpen] = useState(false);

  const [binCode, setBinCode] = useState("");
  const [location, setLocation] = useState("");
  const [fillLevel, setFillLevel] = useState("");

  const [citizenName, setCitizenName] = useState("");
  const [reportLocation, setReportLocation] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState(null);
  const [locationStatus, setLocationStatus] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [collectionBin, setCollectionBin] = useState("");
  const [collectorName, setCollectorName] = useState("");
  const [collectionDate, setCollectionDate] = useState("");

  const [routeName, setRouteName] = useState("");
  const [startLocation, setStartLocation] = useState("");
  const [endLocation, setEndLocation] = useState("");
  const [assignedVehicle, setAssignedVehicle] = useState("");

  const loadAll = async () => {
    try {
      const [b, r, c, rt] = await Promise.all([
        axios.get(`${API}/bins`),
        axios.get(`${API}/reports`),
        axios.get(`${API}/collections`),
        axios.get(`${API}/routes`),
      ]);
      setBins(b.data);
      setReports(r.data);
      setCollections(c.data);
      setRoutes(rt.data);
    } catch (error) {
      console.error("API Error:", error);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const refreshDashboard = async () => {
    await loadAll();
    alert("Dashboard refreshed!");
  };

  const addBin = async (e) => {
    e.preventDefault();
    try {
      const level = Number(fillLevel);
      const computedStatus = level >= 80 ? "CRITICAL" : level >= 50 ? "HALF" : "NORMAL";
      await axios.post(`${API}/bins`, {
        binCode,
        location,
        fillLevel: level,
        status: computedStatus,
      });
      alert("Bin added successfully!");
      setBinCode("");
      setLocation("");
      setFillLevel("");
      const res = await axios.get(`${API}/bins`);
      setBins(res.data);
    } catch (error) {
      alert("Failed to add bin");
      console.error(error);
    }
  };

  const fileToDataUrl = (file) =>
    new Promise((resolve) => {
      if (!file) return resolve("no-image");
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => resolve("no-image");
      reader.readAsDataURL(file);
    });

  const addReport = async (e) => {
    e.preventDefault();

    if (!latitude || !longitude) {
      alert("Please capture your location first!");
      return;
    }

    try {
      const encodedImage = await fileToDataUrl(image);
      const reportData = {
        citizenName: citizenName,
        location: reportLocation,
        latitude: Number(latitude),
        longitude: Number(longitude),
        imageUrl: encodedImage,
        description: description,
        priority: 3,
        status: "PENDING"
      };

      console.log("Sending report:", reportData);

      const response = await axios.post(
        "http://localhost:8090/api/reports",
        reportData
      );

      console.log("Report response:", response.data);

      alert("Report submitted successfully!");

      setCitizenName("");
      setReportLocation("");
      setDescription("");
      setLatitude("");
      setLongitude("");
      setImage(null);
      setLocationStatus("");

      const reportsResponse = await axios.get(
        "http://localhost:8090/api/reports"
      );

      setReports(reportsResponse.data);

    } catch (error) {
      console.error("Report submission error:", error.response || error);
      alert(
        "Failed to submit report: " +
        (error.response?.data?.message || error.message)
      );
    }
  };

  const addCollection = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/collections`, {
        binCode: collectionBin,
        collectorName,
        collectionDate,
        status: "COMPLETED",
      });
      alert("Collection recorded successfully!");
      setCollectionBin("");
      setCollectorName("");
      setCollectionDate("");
      const res = await axios.get(`${API}/collections`);
      setCollections(res.data);
    } catch (error) {
      alert("Failed to record collection");
      console.error(error);
    }
  };

  const addRoute = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/routes`, {
        routeName,
        startLocation,
        endLocation,
        assignedVehicle,
        status: "PLANNED",
      });
      alert("Route created successfully!");
      setRouteName("");
      setStartLocation("");
      setEndLocation("");
      setAssignedVehicle("");
      const res = await axios.get(`${API}/routes`);
      setRoutes(res.data);
    } catch (error) {
      alert("Failed to create route");
      console.error(error);
    }
  };

  const deleteBin = async (id) => {
    if (!window.confirm("Delete this bin?")) return;
    try {
      await axios.delete(`${API}/bins/${id}`);
      const res = await axios.get(`${API}/bins`);
      setBins(res.data);
    } catch (error) {
      alert("Failed to delete bin");
      console.error(error);
    }
  };

  const deleteReport = async (id) => {
    if (!window.confirm("Delete this report?")) return;
    try {
      await axios.delete(`${API}/reports/${id}`);
      const res = await axios.get(`${API}/reports`);
      setReports(res.data);
    } catch (error) {
      alert("Failed to delete report");
      console.error(error);
    }
  };

  const pick = (key) => {
    setActiveModule(key);
    setMenuOpen(false);
  };

  const fillClass = (v) => (v >= 80 ? "crit" : v >= 50 ? "warn" : "");
  const pillClass = (s) => {
    const x = String(s || "").toUpperCase();
    if (x === "FULL" || x === "CRITICAL" || x === "PENDING") return "pill crit";
    if (x === "HALF" || x === "IN_PROGRESS") return "pill warn";
    if (x === "PLANNED") return "pill info";
    if (x === "NORMAL" || x === "COMPLETED" || x === "RESOLVED") return "pill";
    return "pill muted";
  };

  const current = MENU.find((m) => m.key === activeModule);

  // ---- AUTH GATE (new) ----
  if (!currentUser) {
    return <Auth onLoggedIn={setCurrentUser} />;
  }
  // ---- end auth gate ----

  return (
    <div className="layout">
      <div className="topbar">
        <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)}>☰</button>
        <b>Smart Waste</b>
      </div>

      {menuOpen && <div className="overlay" onClick={() => setMenuOpen(false)} />}

      <aside className={menuOpen ? "sidebar open" : "sidebar"}>
        <div className="brand">
          <div className="brand-mark">♻️</div>
          <div className="brand-text">
            <b>Smart Waste</b>
            <span>Municipal Portal</span>
          </div>
        </div>

        <div className="nav-label">Modules</div>
        {MENU.map((item) => (
          <button
            key={item.key}
            className={activeModule === item.key ? "nav active" : "nav"}
            onClick={() => pick(item.key)}
          >
            <span className="nav-ico">{item.ico}</span>
            {item.label}
          </button>
        ))}

        <div className="sidebar-foot">
          <span>👤 {currentUser.username}</span>
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </aside>

      <main className="app">
        <div className="page-head">
          <div>
            <h1>{current.title}</h1>
            <p>{current.sub}</p>
          </div>
          <button className="btn btn-ghost" onClick={refreshDashboard}>
            🔄 Refresh Data
          </button>
        </div>

        <div className="page-body">
          {activeModule === "dashboard" && (
            <>
              <div className="stats">
                <div className="stat">
                  <div className="stat-ico">🗑️</div>
                  <div className="stat-meta">
                    <span>Total Bins</span>
                    <strong>{bins.length}</strong>
                  </div>
                </div>
                <div className="stat">
                  <div className="stat-ico amber">📢</div>
                  <div className="stat-meta">
                    <span>Citizen Reports</span>
                    <strong>{reports.length}</strong>
                  </div>
                </div>
                <div className="stat">
                  <div className="stat-ico blue">🚛</div>
                  <div className="stat-meta">
                    <span>Collections</span>
                    <strong>{collections.length}</strong>
                  </div>
                </div>
                <div className="stat">
                  <div className="stat-ico violet">🗺️</div>
                  <div className="stat-meta">
                    <span>Active Routes</span>
                    <strong>{routes.length}</strong>
                  </div>
                </div>
                <div className="stat">
                  <div className="stat-ico rose">📡</div>
                  <div className="stat-meta">
                    <span>System Status</span>
                    <strong className="ok">Online</strong>
                  </div>
                </div>
              </div>

              <div className="panel">
                <div className="panel-head">
                  <h2>Recent Bins</h2>
                  <span className="count-chip">{bins.length} total</span>
                </div>
                {bins.length === 0 ? (
                  <Empty icon="🗑️" text="No bins registered yet. Add one from Bin Monitoring." />
                ) : (
                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>Bin Code</th>
                          <th>Location</th>
                          <th>Fill Level</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {bins.slice(0, 5).map((bin) => (
                          <tr key={bin.id}>
                            <td data-label="Bin Code"><span className="mono">{bin.binCode}</span></td>
                            <td data-label="Location">{bin.location}</td>
                            <td data-label="Fill Level">
                              <div className="bar-row">
                                <div className={`bar ${fillClass(bin.fillLevel)}`}>
                                  <i style={{ width: `${Math.min(bin.fillLevel, 100)}%` }} />
                                </div>
                                <b>{bin.fillLevel}%</b>
                              </div>
                            </td>
                            <td data-label="Status"><span className={pillClass(bin.status)}>{bin.status}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="panel">
                <div className="panel-head">
                  <h2>Latest Complaints</h2>
                  <span className="count-chip">{reports.length} total</span>
                </div>
                <div className="panel-body">
                  {reports.length === 0 ? (
                    <Empty icon="📢" text="No citizen reports submitted yet." />
                  ) : (
                    <div className="report-grid">
                      {reports.slice(0, 4).map((r) => (
                        <div className="report" key={r.id}>
                          <h3>{r.location}</h3>
                          {r.imageUrl && r.imageUrl !== "no-image" && (
                            <img
                              src={r.imageUrl}
                              alt="Waste complaint"
                              style={{
                                width: "100%",
                                maxHeight: "220px",
                                objectFit: "cover",
                                borderRadius: "12px",
                                marginTop: "10px",
                              }}
                            />
                          )}

                          <p>{r.description}</p>

                          <div className="report-foot">
                            <span className={pillClass(r.status)}>{r.status}</span>
                            <small style={{ color: "#94a3b8" }}>{r.citizenName}</small>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {activeModule === "bins" && (
            <>
              <div className="panel">
                <div className="panel-head">
                  <h2>Register New Bin</h2>
                  <small>All fields required</small>
                </div>
                <div className="panel-body">
                  <form onSubmit={addBin}>
                    <div className="field">
                      <label>Bin Code</label>
                      <input placeholder="e.g. BIN-001" value={binCode} onChange={(e) => setBinCode(e.target.value)} required />
                    </div>
                    <div className="field">
                      <label>Location</label>
                      <input placeholder="e.g. Brodipet 4th Line" value={location} onChange={(e) => setLocation(e.target.value)} required />
                    </div>
                    <div className="field">
                      <label>Fill Level (%)</label>
                      <input type="number" placeholder="0 - 100" value={fillLevel} onChange={(e) => setFillLevel(e.target.value)} min="0" max="100" required />
                    </div>
                    <button className="btn" type="submit">+ Add Bin</button>
                  </form>
                </div>
              </div>

              <div className="panel">
                <div className="panel-head">
                  <h2>All Bins</h2>
                  <span className="count-chip">{bins.length} records</span>
                </div>
                {bins.length === 0 ? (
                  <Empty icon="🗑️" text="No bins yet. Add your first bin above." />
                ) : (
                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>Bin Code</th>
                          <th>Location</th>
                          <th>Fill Level</th>
                          <th>Status</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {bins.map((bin) => (
                          <tr key={bin.id}>
                            <td data-label="Bin Code"><span className="mono">{bin.binCode}</span></td>
                            <td data-label="Location">{bin.location}</td>
                            <td data-label="Fill Level">
                              <div className="bar-row">
                                <div className={`bar ${fillClass(bin.fillLevel)}`}>
                                  <i style={{ width: `${Math.min(bin.fillLevel, 100)}%` }} />
                                </div>
                                <b>{bin.fillLevel}%</b>
                              </div>
                            </td>
                            <td data-label="Status"><span className={pillClass(bin.status)}>{bin.status}</span></td>
                            <td data-label="Action">
                              <button className="btn btn-danger" onClick={() => deleteBin(bin.id)}>Delete</button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}

          {activeModule === "reports" && (
            <>
              <div className="panel">
                <div className="panel-head">
                  <h2>Report a Waste Problem</h2>
                  <small>Citizen complaint form</small>
                </div>
                <div className="panel-body">
                  <form onSubmit={addReport}>
                    <div className="field">
                      <label>Citizen Name</label>
                      <input placeholder="Full name" value={citizenName} onChange={(e) => setCitizenName(e.target.value)} required />
                    </div>
                    <div className="field">
                      <label>Location</label>
                      <input placeholder="Street / area" value={reportLocation} onChange={(e) => setReportLocation(e.target.value)} required />
                    </div>
                    <div className="field">
                      <label>Description</label>
                      <input placeholder="Describe the issue" value={description} onChange={(e) => setDescription(e.target.value)} required />
                    </div>
                    <div className="field">
                      <label>Waste Photo</label>

                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={(e) => setImage(e.target.files[0])}
                        required
                      />

                      {image && (
                        <p>Selected: {image.name}</p>
                      )}
                    </div>

                    <div className="field">
                      <label>Location</label>
                      <button
                        type="button"
                        onClick={() => {
                          if (!navigator.geolocation) {
                            setLocationStatus("Geolocation is not supported");
                            return;
                          }

                          navigator.geolocation.getCurrentPosition(
                            (position) => {
                              setLatitude(position.coords.latitude);
                              setLongitude(position.coords.longitude);

                              setLocationStatus("Location captured successfully!");
                            },
                            (error) => {
                              console.error(error);
                              setLocationStatus("Location permission denied or unavailable");
                            },
                            {
                              enableHighAccuracy: true,
                              timeout: 10000,
                              maximumAge: 0
                            }
                          );
                        }}
                      >
                        📍 Capture My Location
                      </button>

                      <p>{locationStatus}</p>
                    </div>
                    <button className="btn" type="submit">Submit Report</button>
                  </form>
                </div>
              </div>

              <div className="panel">
                <div className="panel-head">
                  <h2>All Citizen Reports</h2>
                  <span className="count-chip">{reports.length} records</span>
                </div>
                <div className="panel-body">
                  {reports.length === 0 ? (
                    <Empty icon="📢" text="No reports submitted yet." />
                  ) : (
                    <div className="report-grid">
                      {reports.map((r) => (
                        <div className="report" key={r.id}>
                          <h3>{r.location}</h3>
                          {r.imageUrl && r.imageUrl !== "no-image" && (
                            <img
                              src={r.imageUrl}
                              alt="Uploaded waste"
                              style={{
                                width: "100%",
                                maxHeight: "220px",
                                objectFit: "cover",
                                borderRadius: "12px",
                                marginTop: "10px",
                              }}
                            />
                          )}

                          <p>{r.description}</p>
                          <p style={{ fontSize: 12, color: "#94a3b8" }}>
                            👤 {r.citizenName} · 📍 {r.latitude}, {r.longitude}
                          </p>
                          <div className="report-foot">
                            <span className={pillClass(r.status)}>{r.status}</span>
                            <button className="btn btn-danger" onClick={() => deleteReport(r.id)}>Delete</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {activeModule === "collections" && (
            <>
              <div className="panel">
                <div className="panel-head">
                  <h2>Record a Collection</h2>
                  <small>Pickup entry</small>
                </div>
                <div className="panel-body">
                  <form onSubmit={addCollection}>
                    <div className="field">
                      <label>Bin Code</label>
                      <input placeholder="e.g. BIN-001" value={collectionBin} onChange={(e) => setCollectionBin(e.target.value)} required />
                    </div>
                    <div className="field">
                      <label>Collector Name</label>
                      <input placeholder="Staff name" value={collectorName} onChange={(e) => setCollectorName(e.target.value)} required />
                    </div>
                    <div className="field">
                      <label>Collection Date</label>
                      <input type="date" value={collectionDate} onChange={(e) => setCollectionDate(e.target.value)} required />
                    </div>
                    <button className="btn" type="submit">Record Collection</button>
                  </form>
                </div>
              </div>

              <div className="panel">
                <div className="panel-head">
                  <h2>Collection History</h2>
                  <span className="count-chip">{collections.length} records</span>
                </div>
                {collections.length === 0 ? (
                  <Empty icon="🚛" text="No collections recorded yet." />
                ) : (
                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>Bin Code</th>
                          <th>Collector</th>
                          <th>Date</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {collections.map((c) => (
                          <tr key={c.id}>
                            <td data-label="Bin Code"><span className="mono">{c.binCode}</span></td>
                            <td data-label="Collector">{c.collectorName}</td>
                            <td data-label="Date">{c.collectionDate}</td>
                            <td data-label="Status"><span className={pillClass(c.status)}>{c.status}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}

          {activeModule === "routes" && (
            <>
              <div className="panel">
                <div className="panel-head">
                  <h2>Create Collection Route</h2>
                  <small>Assign a vehicle</small>
                </div>
                <div className="panel-body">
                  <form onSubmit={addRoute}>
                    <div className="field">
                      <label>Route Name</label>
                      <input placeholder="e.g. Zone-A Morning" value={routeName} onChange={(e) => setRouteName(e.target.value)} required />
                    </div>
                    <div className="field">
                      <label>Start Location</label>
                      <input placeholder="Start point" value={startLocation} onChange={(e) => setStartLocation(e.target.value)} required />
                    </div>
                    <div className="field">
                      <label>End Location</label>
                      <input placeholder="End point" value={endLocation} onChange={(e) => setEndLocation(e.target.value)} required />
                    </div>
                    <div className="field">
                      <label>Assigned Vehicle</label>
                      <input placeholder="e.g. AP07-TR-1234" value={assignedVehicle} onChange={(e) => setAssignedVehicle(e.target.value)} required />
                    </div>
                    <button className="btn" type="submit">Create Route</button>
                  </form>
                </div>
              </div>

              <div className="panel">
                <div className="panel-head">
                  <h2>All Routes</h2>
                  <span className="count-chip">{routes.length} records</span>
                </div>
                {routes.length === 0 ? (
                  <Empty icon="🗺️" text="No routes created yet." />
                ) : (
                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>Route</th>
                          <th>Start</th>
                          <th>End</th>
                          <th>Vehicle</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {routes.map((r) => (
                          <tr key={r.id}>
                            <td data-label="Route">{r.routeName}</td>
                            <td data-label="Start">{r.startLocation}</td>
                            <td data-label="End">{r.endLocation}</td>
                            <td data-label="Vehicle"><span className="mono">{r.assignedVehicle}</span></td>
                            <td data-label="Status"><span className={pillClass(r.status)}>{r.status}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;