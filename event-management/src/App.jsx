import { useState, useEffect } from "react";
import "./App.css";
 
const initialEvents = [
  {
    id: 1,
    title: "Technology Innovation Summit",
    category: "Technology",
    date: "2026-12-15",
    time: "09:00",
    location: "Zurich Convention Center",
    organizer: "John Smith",
    capacity: 300,
    registered: 245,
    status: "Upcoming",
    description: "A conference exploring the latest technology innovations."
  },
  {
    id: 2,
    title: "Business Leadership Conference",
    category: "Business",
    date: "2026-12-20",
    time: "10:00",
    location: "Geneva Business Hall",
    organizer: "Sarah Johnson",
    capacity: 200,
    registered: 120,
    status: "Upcoming",
    description: "Learn leadership strategies from industry experts."
  },
  {
    id: 3,
    title: "Digital Marketing Workshop",
    category: "Education",
    date: "2026-12-25",
    time: "14:00",
    location: "Online",
    organizer: "Michael Brown",
    capacity: 100,
    registered: 85,
    status: "Upcoming",
    description: "An interactive digital marketing training workshop."
  },
  {
    id: 4,
    title: "Community Sports Festival",
    category: "Sports",
    date: "2026-11-20",
    time: "08:00",
    location: "Zurich Sports Arena",
    organizer: "David Wilson",
    capacity: 500,
    registered: 420,
    status: "Completed",
    description: "A community festival celebrating sports and fitness."
  },
  {
    id: 5,
    title: "Creative Design Exhibition",
    category: "Arts",
    date: "2026-12-28",
    time: "11:00",
    location: "Art Gallery Zurich",
    organizer: "Emma Davis",
    capacity: 150,
    registered: 75,
    status: "Upcoming",
    description: "An exhibition showcasing creative design projects."
  }
];


function App() {
  const [events, setEvents] = useState(() => {
    try {
      const saved = localStorage.getItem("events");
      return saved ? JSON.parse(saved) : initialEvents;
    } catch {
      return initialEvents;
    }
  });

  const [participants, setParticipants] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("participants")) || [
        {
          id: 1,
          name: "Alex Morgan",
          email: "alex@example.com",
          eventId: 1
        },
        {
          id: 2,
          name: "Sophia Wilson",
          email: "sophia@example.com",
          eventId: 1
        },
        {
          id: 3,
          name: "Daniel Brown",
          email: "daniel@example.com",
          eventId: 2
        }
      ];
    } catch {
      return [];
    }
  });

  const [activePage, setActivePage] = useState("dashboard");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [viewEvent, setViewEvent] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    localStorage.setItem("events", JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    localStorage.setItem("participants", JSON.stringify(participants));
  }, [participants]);

  const totalEvents = events.length;

  const upcomingEvents = events.filter(
    event => event.status === "Upcoming"
  ).length;

  const completedEvents = events.filter(
    event => event.status === "Completed"
  ).length;

  const totalParticipants = participants.length;

  const filteredEvents = events.filter(event => {
    const matchesSearch =
      event.title.toLowerCase().includes(search.toLowerCase()) ||
      event.location.toLowerCase().includes(search.toLowerCase()) ||
      event.organizer.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || event.status === filter;

    return matchesSearch && matchesFilter;
  });

  const saveEvent = (eventData) => {
    if (editingEvent) {
      setEvents(prev =>
        prev.map(event =>
          event.id === editingEvent.id
            ? { ...eventData, id: editingEvent.id }
            : event
        )
      );
      showMessage("Event updated successfully!");
    } else {
      setEvents(prev => [
        { ...eventData, id: Date.now(), registered: 0 },
        ...prev
      ]);
      showMessage("Event created successfully!");
    }

    setShowForm(false);
    setEditingEvent(null);
  };

  const deleteEvent = (id) => {
    if (!window.confirm("Are you sure you want to delete this event?")) {
      return;
    }

    setEvents(prev => prev.filter(event => event.id !== id));

    setParticipants(prev =>
      prev.filter(person => person.eventId !== id)
    );

    showMessage("Event deleted successfully!");
  };

  const showMessage = (text) => {
    setMessage(text);
    window.setTimeout(() => setMessage(""), 3000);
  };

  const editEvent = (event) => {
    setEditingEvent(event);
    setShowForm(true);
  };

  const addParticipant = (participant) => {
    const event = events.find(
      item => item.id === Number(participant.eventId)
    );

    if (!event) return;

    if (event.registered >= event.capacity) {
      showMessage("This event has reached its capacity.");
      return;
    }

    const alreadyRegistered = participants.some(
      person =>
        person.eventId === event.id &&
        person.email.toLowerCase() === participant.email.toLowerCase()
    );

    if (alreadyRegistered) {
      showMessage("This participant is already registered.");
      return;
    }

    setParticipants(prev => [
      { ...participant, id: Date.now(), eventId: event.id },
      ...prev
    ]);

    setEvents(prev =>
      prev.map(item =>
        item.id === event.id
          ? { ...item, registered: item.registered + 1 }
          : item
      )
    );

    showMessage("Participant registered successfully!");
  };

  const removeParticipant = (participant) => {
    setParticipants(prev =>
      prev.filter(item => item.id !== participant.id)
    );

    setEvents(prev =>
      prev.map(event =>
        event.id === participant.eventId
          ? {
              ...event,
              registered: Math.max(0, event.registered - 1)
            }
          : event
      )
    );

    showMessage("Participant removed successfully!");
  };

  return (
    <div className="app-container">

      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
      />

      <main className="main-content">

        <Header
          activePage={activePage}
          setActivePage={setActivePage}
        />

        {message && (
          <div className="notification">
            {message}
          </div>
        )}

        {activePage === "dashboard" && (
          <Dashboard
            events={events}
            totalEvents={totalEvents}
            upcomingEvents={upcomingEvents}
            completedEvents={completedEvents}
            totalParticipants={totalParticipants}
            setActivePage={setActivePage}
            setViewEvent={setViewEvent}
          />
        )}

        {activePage === "events" && (
          <EventList
            events={filteredEvents}
            search={search}
            setSearch={setSearch}
            filter={filter}
            setFilter={setFilter}
            onAdd={() => {
              setEditingEvent(null);
              setShowForm(true);
            }}
            onEdit={editEvent}
            onDelete={deleteEvent}
            onView={setViewEvent}
          />
        )}

        {activePage === "participants" && (
          <Participants
            participants={participants}
            events={events}
            onAdd={addParticipant}
            onDelete={removeParticipant}
          />
        )}

        {activePage === "analytics" && (
          <Analytics
            events={events}
            participants={participants}
          />
        )}

      </main>

      {showForm && (
        <EventForm
          event={editingEvent}
          onSave={saveEvent}
          onClose={() => {
            setShowForm(false);
            setEditingEvent(null);
          }}
        />
      )}

      {viewEvent && (
        <EventDetails
          event={viewEvent}
          onClose={() => setViewEvent(null)}
          onEdit={() => {
            const event = events.find(
              item => item.id === viewEvent.id
            );

            setViewEvent(null);
            if (event) editEvent(event);
          }}
        />
      )}

    </div>
  );
}

/* Sidebar */

function Sidebar({ activePage, setActivePage }) {
  const menu = [
    ["dashboard", "▦", "Dashboard"],
    ["events", "▣", "Events"],
    ["participants", "♙", "Participants"],
    ["analytics", "▥", "Analytics"]
  ];

  return (
    <aside className="sidebar">

      <div className="brand">
        <span>Event</span>Flow.
      </div>

      <p className="menu-label">MENU</p>

      <nav>
        {menu.map(([id, icon, label]) => (
          <button
            key={id}
            className={activePage === id ? "menu-item active" : "menu-item"}
            onClick={() => setActivePage(id)}
          >
            <span>{icon}</span>
            {label}
          </button>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="profile">
          <div className="avatar">AD</div>
          <div>
            <strong>Admin User</strong>
            <small>Event Organizer</small>
          </div>
        </div>
      </div>

    </aside>
  );
}

/* Header */

function Header({ activePage }) {
  const titles = {
    dashboard: "Dashboard",
    events: "Event Management",
    participants: "Participants",
    analytics: "Analytics"
  };

  return (
    <header className="top-header">
      <div>
        <h2>{titles[activePage]}</h2>
        <p>Welcome back! Here's what's happening with your events.</p>
      </div>

      <div className="header-right">
        <span className="admin-badge">Administrator</span>
        <div className="avatar">AD</div>
      </div>
    </header>
  );
}

/* Dashboard */

function Dashboard({
  events,
  totalEvents,
  upcomingEvents,
  completedEvents,
  totalParticipants,
  setActivePage,
  setViewEvent
}) {
  const stats = [
    ["Total Events", totalEvents, "▣"],
    ["Upcoming Events", upcomingEvents, "◷"],
    ["Completed Events", completedEvents, "✓"],
    ["Participants", totalParticipants, "♙"]
  ];

  return (
    <section className="page">

      <div className="page-heading">
        <div>
          <h1>Overview</h1>
          <p>Here's a summary of your event activities.</p>
        </div>

        <button
          className="primary-btn"
          onClick={() => setActivePage("events")}
        >
          Manage Events →
        </button>
      </div>

      <div className="stats-grid">
        {stats.map(([label, value, icon]) => (
          <div className="stat-card" key={label}>
            <div className="stat-icon">{icon}</div>
            <p>{label}</p>
            <h2>{value}</h2>
          </div>
        ))}
      </div>

      <div className="content-card">

        <div className="card-heading">
          <div>
            <h3>Recent Events</h3>
            <p>Overview of your latest events</p>
          </div>

          <button
            className="text-btn"
            onClick={() => setActivePage("events")}
          >
            View All →
          </button>
        </div>

        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Event Name</th>
                <th>Date</th>
                <th>Location</th>
                <th>Participants</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {events.slice(0, 5).map(event => (
                <tr key={event.id}>
                  <td>
                    <strong>{event.title}</strong>
                  </td>
                  <td>{event.date}</td>
                  <td>{event.location}</td>
                  <td>{event.registered}/{event.capacity}</td>
                  <td>
                    <Status status={event.status} />
                  </td>
                </tr>
              ))}

              {events.length === 0 && (
                <tr>
                  <td colSpan="5">No events available.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>

      <div className="upcoming-grid">
        {events.slice(0, 2).map(event => (
          <div className="upcoming-card" key={event.id}>
            <span>{event.category}</span>
            <h3>{event.title}</h3>
            <p>📅 {event.date}</p>
            <p>📍 {event.location}</p>
            <button onClick={() => setViewEvent(event)}>
              View Details →
            </button>
          </div>
        ))}
      </div>

    </section>
  );
}

/* Status Badge */

function Status({ status }) {
  return (
    <span className={`status ${status.toLowerCase()}`}>
      {status}
    </span>
  );
}

/* Event List */

function EventList({
  events,
  search,
  setSearch,
  filter,
  setFilter,
  onAdd,
  onEdit,
  onDelete,
  onView
}) {
  return (
    <section className="page">

      <div className="page-heading">
        <div>
          <h1>All Events</h1>
          <p>Create and manage your events.</p>
        </div>

        <button className="primary-btn" onClick={onAdd}>
          + Create Event
        </button>
      </div>

      <div className="content-card">

        <div className="toolbar">
          <input
            type="text"
            placeholder="Search events..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />

          <select
            value={filter}
            onChange={e => setFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Upcoming">Upcoming</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Event</th>
                <th>Date</th>
                <th>Location</th>
                <th>Organizer</th>
                <th>Participants</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {events.map(event => (
                <tr key={event.id}>
                  <td>
                    <strong>{event.title}</strong>
                    <small className="table-subtitle">
                      {event.category}
                    </small>
                  </td>

                  <td>{event.date}</td>
                  <td>{event.location}</td>
                  <td>{event.organizer}</td>
                  <td>{event.registered}/{event.capacity}</td>

                  <td>
                    <Status status={event.status} />
                  </td>

                  <td>
                    <div className="action-buttons">
                      <button onClick={() => onView(event)}>View</button>
                      <button onClick={() => onEdit(event)}>Edit</button>
                      <button
                        className="delete-action"
                        onClick={() => onDelete(event.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {events.length === 0 && (
                <tr>
                  <td colSpan="7" className="no-data">
                    No matching events found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>

    </section>
  );
}

/* Event Form */

function EventForm({ event, onSave, onClose }) {
  const [form, setForm] = useState({
    title: event?.title || "",
    category: event?.category || "Technology",
    date: event?.date || "",
    time: event?.time || "09:00",
    location: event?.location || "",
    organizer: event?.organizer || "",
    capacity: event?.capacity || 100,
    registered: event?.registered || 0,
    status: event?.status || "Upcoming",
    description: event?.description || ""
  });

  const change = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const submit = (e) => {
    e.preventDefault();

    if (Number(form.capacity) < Number(form.registered)) {
      alert("Capacity cannot be lower than current registrations.");
      return;
    }

    onSave({
      ...form,
      capacity: Number(form.capacity),
      registered: Number(form.registered)
    });
  };

  return (
    <div className="modal-backdrop">
      <form className="event-form" onSubmit={submit}>

        <div className="form-heading">
          <div>
            <h2>{event ? "Edit Event" : "Create New Event"}</h2>
            <p>Enter your event information below.</p>
          </div>

          <button type="button" onClick={onClose}>×</button>
        </div>

        <label>Event Title</label>
        <input
          name="title"
          value={form.title}
          onChange={change}
          required
          placeholder="Enter event title"
        />

        <div className="form-row">
          <div>
            <label>Category</label>
            <select name="category" value={form.category} onChange={change}>
              <option>Technology</option>
              <option>Business</option>
              <option>Education</option>
              <option>Sports</option>
              <option>Arts</option>
              <option>Entertainment</option>
              <option>Community</option>
            </select>
          </div>

          <div>
            <label>Status</label>
            <select name="status" value={form.status} onChange={change}>
              <option>Upcoming</option>
              <option>Completed</option>
              <option>Cancelled</option>
            </select>
          </div>
        </div>

        <div className="form-row">
          <div>
            <label>Date</label>
            <input
              type="date"
              name="date"
              value={form.date}
              onChange={change}
              required
            />
          </div>

          <div>
            <label>Time</label>
            <input
              type="time"
              name="time"
              value={form.time}
              onChange={change}
              required
            />
          </div>
        </div>

        <label>Location</label>
        <input
          name="location"
          value={form.location}
          onChange={change}
          required
          placeholder="Event location"
        />

        <label>Organizer</label>
        <input
          name="organizer"
          value={form.organizer}
          onChange={change}
          required
          placeholder="Organizer name"
        />

        <div className="form-row">
          <div>
            <label>Capacity</label>
            <input
              type="number"
              min="1"
              name="capacity"
              value={form.capacity}
              onChange={change}
              required
            />
          </div>

          <div>
            <label>Registered Participants</label>
            <input
              type="number"
              min="0"
              name="registered"
              value={form.registered}
              onChange={change}
              required
            />
          </div>
        </div>

        <label>Description</label>
        <textarea
          name="description"
          value={form.description}
          onChange={change}
          rows="3"
          placeholder="Describe your event..."
        />

        <div className="form-actions">
          <button type="button" className="cancel-btn" onClick={onClose}>
            Cancel
          </button>

          <button type="submit" className="primary-btn">
            {event ? "Save Changes" : "Create Event"}
          </button>
        </div>

      </form>
    </div>
  );
}

/* Event Details */

function EventDetails({ event, onClose, onEdit }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="details-modal"
        onClick={e => e.stopPropagation()}
      >
        <div className="form-heading">
          <h2>Event Details</h2>
          <button onClick={onClose}>×</button>
        </div>

        <span className="event-category">{event.category}</span>
        <h2>{event.title}</h2>

        <Status status={event.status} />

        <div className="details-list">
          <p>📅 <strong>Date:</strong> {event.date}</p>
          <p>🕒 <strong>Time:</strong> {event.time}</p>
          <p>📍 <strong>Location:</strong> {event.location}</p>
          <p>♙ <strong>Organizer:</strong> {event.organizer}</p>
          <p>👥 <strong>Participants:</strong> {event.registered}/{event.capacity}</p>
        </div>

        <h3>Description</h3>
        <p className="description">{event.description || "No description provided."}</p>

        <div className="form-actions">
          <button className="cancel-btn" onClick={onClose}>Close</button>
          <button className="primary-btn" onClick={onEdit}>Edit Event</button>
        </div>
      </div>
    </div>
  );
}

/* Participants */

function Participants({ participants, events, onAdd, onDelete }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    eventId: events[0]?.id || ""
  });

  const [search, setSearch] = useState("");

  const filtered = participants.filter(person =>
    person.name.toLowerCase().includes(search.toLowerCase()) ||
    person.email.toLowerCase().includes(search.toLowerCase())
  );

  const submit = (e) => {
    e.preventDefault();

    if (!form.eventId) return;

    onAdd(form);

    setForm({
      name: "",
      email: "",
      eventId: events[0]?.id || ""
    });
  };

  return (
    <section className="page">

      <div className="page-heading">
        <div>
          <h1>Participants</h1>
          <p>Manage event registrations and attendees.</p>
        </div>
      </div>

      <div className="content-card participant-form-card">
        <h3>Register New Participant</h3>

        <form className="participant-form" onSubmit={submit}>
          <input
            placeholder="Full name"
            value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })}
            required
          />

          <input
            type="email"
            placeholder="Email address"
            value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })}
            required
          />

          <select
            value={form.eventId}
            onChange={e => setForm({ ...form, eventId: e.target.value })}
            required
          >
            <option value="">Select Event</option>
            {events.filter(event => event.status === "Upcoming").map(event => (
              <option key={event.id} value={event.id}>
                {event.title}
              </option>
            ))}
          </select>

          <button className="primary-btn" type="submit">
            + Register
          </button>
        </form>
      </div>

      <div className="content-card">
        <div className="card-heading">
          <h3>Registered Participants ({participants.length})</h3>
          <input
            placeholder="Search participants..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Participant</th>
                <th>Email</th>
                <th>Event</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map(person => (
                <tr key={person.id}>
                  <td><strong>{person.name}</strong></td>
                  <td>{person.email}</td>
                  <td>
                    {events.find(e => e.id === person.eventId)?.title || "Deleted event"}
                  </td>
                  <td>
                    <button
                      className="delete-action"
                      onClick={() => {
                        if (window.confirm("Remove this participant?")) {
                          onDelete(person);
                        }
                      }}
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}

              {filtered.length === 0 && (
                <tr>
                  <td colSpan="4">No participants found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </section>
  );
}

/* Analytics */

function Analytics({ events, participants }) {
  const totalCapacity = events.reduce(
    (sum, event) => sum + Number(event.capacity), 0
  );

  const registered = events.reduce(
    (sum, event) => sum + Number(event.registered), 0
  );

  const occupancy = totalCapacity
    ? Math.round((registered / totalCapacity) * 100)
    : 0;

  const categories = [...new Set(events.map(event => event.category))];

  return (
    <section className="page">

      <div className="page-heading">
        <div>
          <h1>Analytics</h1>
          <p>Monitor your event performance and registrations.</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">▣</div>
          <p>Total Events</p>
          <h2>{events.length}</h2>
        </div>

        <div className="stat-card">
          <div className="stat-icon">♙</div>
          <p>Total Registrations</p>
          <h2>{registered}</h2>
        </div>

        <div className="stat-card">
          <div className="stat-icon">%</div>
          <p>Capacity Utilization</p>
          <h2>{occupancy}%</h2>
        </div>

        <div className="stat-card">
          <div className="stat-icon">✓</div>
          <p>Participant Records</p>
          <h2>{participants.length}</h2>
        </div>
      </div>

      <div className="content-card analytics-card">
        <h3>Event Registration Overview</h3>

        {events.map(event => {
          const percentage = event.capacity
            ? Math.min(100, Math.round(
                event.registered / event.capacity * 100
              ))
            : 0;

          return (
            <div className="progress-item" key={event.id}>
              <div className="progress-label">
                <strong>{event.title}</strong>
                <span>{percentage}%</span>
              </div>

              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${percentage}%` }}
                />
              </div>

              <small>
                {event.registered} registered out of {event.capacity}
              </small>
            </div>
          );
        })}
      </div>

      <div className="content-card">
        <h3>Events by Category</h3>

        {categories.map(category => {
          const count = events.filter(
            event => event.category === category
          ).length;

          return (
            <div className="category-row" key={category}>
              <strong>{category}</strong>
              <span>{count} events</span>
            </div>
          );
        })}

        {categories.length === 0 && <p>No event data available.</p>}
      </div>

    </section>
  );
}

export default App;