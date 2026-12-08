const superadminHome = "System Overview";
const superadminSync = "Edge Hub & Sync Snapshot";
const superadminNotifications = "Notifications";
const superadminProfile = "Profile";
const demoHub = {name:"PAEZ-HUB-01",model:"Intel Core i5-8400T Mini PC",cloudCapacityMB:5000,
  diagnostics:[["Apache, MySQL, and Redis","Under evaluation"],["Local DNS router","Under evaluation"],["Cloud API latency","Under evaluation"]]};
const superadminPrimary = [
  ["Overview", "home", [[superadminHome]]],
  ["Hubs & Sync", "hubs", [[superadminSync]]],
["People & Access", "people", [
  ["Users & Academic Structure", "People directory"],
  ["Strand management"],
  ["Section management"],
  ["Class archives"],
]],
  ["Storage & Backups", "storage", [["Cloud & Storage","Storage & Backups"],["Support triage"]]],
];
const superadminMoreSections = superadminPrimary.slice(3);
const superadminMorePanel = "More sections";

const superadminIconPaths = {
  people: "M14 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-4M16 3a4 4 0 0 1 0 8M12 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
  storage: "M21 6c0 2-4 4-9 4S3 8 3 6s4-4 9-4 9 2 9 4ZM3 6v12c0 2 4 4 9 4s9-2 9-4V6M3 12c0 2 4 4 9 4s9-2 9-4",
  shield: "M12 22s7-3 7-9V5l-7-3-7 3v8c0 6 7 9 7 9Z",
  reports: "M14 2H5v20h14V7l-5-5Zm0 0v5h5M8 12h8m-8 4h8",
  more: "M5 12h.01M12 12h.01M19 12h.01",
};

const superadminMobileLabels = {
  "Hubs & Sync": "Hubs",
  "People & Access": "People",
};

function SuperadminIcon({name}) {
  const path = superadminIconPaths[name];
  if (path) return <svg className="superadmin-icon" width="20" height="20" viewBox="0 0 24 24"
    fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={path}/>
  </svg>;
  return <picture className="superadmin-icon">
    <img src={`/assets/superadmin-${name}.svg`} alt=""/>
  </picture>;
}

function EdgeHubSnapshot({hub,sync,onSyncPending}) {
  const localEdge=["localhost","127.0.0.1"].includes(location.hostname);
  return <>
    <section className="superadmin-hero"><div className="superadmin-hero-inner">
      <h2>{hub?.name || "Sync status"}</h2><p>{hub?.model || "No Hub hardware snapshot available"}</p>
      <p>{sync.lastSyncedAt ? timestamp(sync.lastSyncedAt)+" PHT" : "No completed sync in this preview"}</p>
    </div></section>
    <AdminCard><h2>Last sync batch</h2><div className="portal-inset-surface portal-inset-content">
      {sync.batch ? <>
        <p>{sync.batch.submissions} submissions, {sync.batch.auditLogs} audit logs, and {sync.batch.profiles} account updates</p>
        <p>{sync.batch.failed} failed in the last completed batch</p>
      </> : <p>No sync batches completed this session.</p>}
      {!sync.pending && !sync.failed && <EmptyState kind="sync"/>}
      {localEdge && <><p>{sync.pending} records in the local preview queue</p>
        <AdminButton tone="primary" disabled={!sync.pending && !sync.failed} onClick={onSyncPending}>{sync.failed ? "Sync now and retry failures" : "Sync now"}</AdminButton>
      </>}
      </div>
    </AdminCard>
  </>;
}

function AccountActivityLog({ demo, actor, previewLogs }) {
  const [logs, setLogs] = React.useState([]);
  const [loading, setLoading] = React.useState(!demo);
  const [error, setError] = React.useState("");
  const [hasMore, setHasMore] = React.useState(false);
  const [reload, setReload] = React.useState(0);

  React.useEffect(() => {
    if (demo) {
      setLoading(false);
      setError("");
      return;
    }

    const controller = new AbortController();
    let active = true;

    async function loadActivity() {
      setLoading(true);
      setError("");
      setLogs([]);
      setHasMore(false);

      try {
        const response = await fetch("/api/accounts/activity", {
          cache: "no-store",
          signal: controller.signal,
        });

        const data = await response.json();

        if (!response.ok || !Array.isArray(data.logs)) {
          throw new Error(
            data.error || "Could not load account activity."
          );
        }

        const savedLogs = data.logs.map(item => {
          const time = Date.parse(
            item.occurred_at.replace(" ", "T") + "+08:00"
          );

          if (!Number.isFinite(time)) {
            throw new Error(
              "The Hub returned an invalid activity timestamp."
            );
          }

          return { ...item, time };
        });

        if (!active) return;

        setLogs(savedLogs);
        setHasMore(Boolean(data.has_more));
      } catch (error) {
        if (active && error.name !== "AbortError") {
          setError(
            error.message || "Could not reach the Hub."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadActivity();

    return () => {
      active = false;
      controller.abort();
    };
  }, [demo, actor, reload]);

  if (demo) {
    return <ActivityLog logs={previewLogs} />;
  }

  return (
    <>
      <AdminCard>
        <h2>Account activity</h2>

        <p>
          Saved student, Admin, and Superadmin activities:
          sign-ins, class creation and enrollment, assessment
          drafts, publishing, submissions, and account-management
          changes.
        </p>

        <div className="admin-buttons">
          <AdminButton
            tone="plain"
            disabled={loading}
            onClick={() => setReload(value => value + 1)}
          >
            {loading ? "Loading..." : "Refresh activity"}
          </AdminButton>
        </div>

        {loading && (
          <p role="status">Loading saved account activity...</p>
        )}

        {error && (
          <p className="assessment-error" role="alert">
            {error}
          </p>
        )}

        {!loading && !error && hasMore && (
          <p>
            Showing the latest 200 events. Search and date
            filters apply to these loaded events.
          </p>
        )}
      </AdminCard>

      {!loading && !error && (
        <ActivityLog logs={logs} />
      )}
    </>
  );
}

function SuperadminStrands({ demo }) {
  const [strands, setStrands] = React.useState([]);
  const [loading, setLoading] = React.useState(!demo);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");
  const [status, setStatus] = React.useState("");
  const [reload, setReload] = React.useState(0);
  const [form, setForm] = React.useState(null);
  const [name, setName] = React.useState("");
  const submitting = React.useRef(false);

  React.useEffect(() => {
    if (demo) return;

    const controller = new AbortController();
    let active = true;

    async function load() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch("/api/strands/manage", {
          cache: "no-store",
          signal: controller.signal,
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Could not load strands.");
        }

        if (!Array.isArray(data.strands)) {
          throw new Error("The server returned an invalid strand list.");
        }

        if (active) setStrands(data.strands);
      } catch (error) {
        if (active) {
          setError(error.message || "Could not connect to the server.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();

    return () => {
      active = false;
      controller.abort();
    };
  }, [demo, reload]);

  function open(action, strand = null) {
    setForm({ action, strand });
    setName(strand?.name || "");
    setError("");
    setStatus("");
  }

  async function save(event) {
    event.preventDefault();

    if (demo || !form || loading || submitting.current) return;

    const { action, strand } = form;
    const payload = { action };

    if (action === "create" || action === "edit") {
      payload.name = name.trim();

      if (!payload.name) {
        setError("Enter the strand name.");
        return;
      }
    }

    if (strand) {
      payload.id = strand.id;
      payload.original_name = strand.name;
      payload.original_is_active = strand.is_active;
    }

    submitting.current = true;
    setBusy(true);
    setError("");
    setStatus("");

    try {
      const response = await fetch("/api/strands/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not save the strand.");
      }

      if (!data.strand?.id ||
          (strand && data.strand.id !== strand.id)) {
        throw new Error("Reload the list to check the saved strand.");
      }

      const messages = {
        create: "Strand created.",
        edit: "Strand updated.",
        delete: "Strand deleted. Existing records were preserved.",
        restore: "Strand restored.",
      };

      setStatus(messages[action]);
      setForm(null);
      setReload(value => value + 1);
    } catch (error) {
      setError(error.message || "Could not connect to the server.");
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  if (demo) {
    return (
      <AdminCard>
        <h2>Strand management</h2>
        <p>Sign in as a Superadmin to manage saved strands.</p>
      </AdminCard>
    );
  }

  return (
    <AdminCard>
      <h2>Strand management</h2>
      <p>
        Manage the strands available when teachers create classes.
        Deleted strands can be restored.
      </p>

      {status && <p role="status">{status}</p>}
      {error && <p className="assessment-error" role="alert">{error}</p>}
      {loading && <p role="status">Loading strands...</p>}

      <div className="admin-buttons">
        <AdminButton
          tone="primary"
          disabled={busy || loading || !!form}
          onClick={() => open("create")}
        >
          Create strand
        </AdminButton>
        <AdminButton
          tone="plain"
          disabled={busy || loading}
          onClick={() => {
            setForm(null);
            setReload(value => value + 1);
          }}
        >
          Reload list
        </AdminButton>
      </div>

      {form && (
        <form className="spec-form" onSubmit={save} aria-busy={busy}>
          <h3>
            {{
              create: "Create strand",
              edit: "Edit strand",
              delete: "Delete strand?",
              restore: "Restore strand?",
            }[form.action]}
          </h3>

          {["create", "edit"].includes(form.action) ? (
            <>
              <AdminField label="Strand name">
                <input
                  value={name}
                  onChange={event => setName(event.target.value)}
                  maxLength={50}
                  required
                  disabled={busy}
                />
              </AdminField>
              {form.action === "edit" && (
                <p>
                  Existing classes and student academic profiles
                  will use the updated strand name.
                </p>
              )}
            </>
          ) : (
            <p>
              {form.action === "delete"
                ? `Delete "${form.strand.name}" from available strand selections? Existing classes and records will be preserved.`
                : `Make "${form.strand.name}" available again?`}
            </p>
          )}

          <div className="admin-buttons">
            <AdminButton
              tone="plain"
              disabled={busy}
              onClick={() => {
                setForm(null);
                setError("");
              }}
            >
              Cancel
            </AdminButton>
            <AdminButton
              type="submit"
              tone={form.action === "delete" ? "danger" : "primary"}
              disabled={busy || loading}
            >
              {busy ? "Saving..." : "Confirm"}
            </AdminButton>
          </div>
        </form>
      )}

      {!loading && (
        <div className="admin-record-scroll">
          <table className="admin-table">
            <thead>
              <tr>
                <th scope="col">Strand</th>
                <th scope="col">Status</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {strands.map(strand => (
                <tr key={strand.id}>
                  <th scope="row">{strand.name}</th>
                  <td>{strand.is_active ? "Active" : "Deleted"}</td>
                  <td>
                    <div className="admin-buttons">
                      {strand.is_active ? (
                        <>
                          <AdminButton
                            tone="plain"
                            disabled={busy || !!form}
                            onClick={() => open("edit", strand)}
                          >
                            Edit
                          </AdminButton>
                          <AdminButton
                            tone="danger"
                            disabled={busy || !!form}
                            onClick={() => open("delete", strand)}
                          >
                            Delete
                          </AdminButton>
                        </>
                      ) : (
                        <AdminButton
                          tone="primary"
                          disabled={busy || !!form}
                          onClick={() => open("restore", strand)}
                        >
                          Restore
                        </AdminButton>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!strands.length && <p>No strands found.</p>}
        </div>
      )}
    </AdminCard>
  );
}

function SuperadminSections({ demo }) {
  const [data, setData] = React.useState({
    sections: [],
    strands: [],
    advisers: [],
  });
  const [loading, setLoading] = React.useState(!demo);
  const [ready, setReady] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");
  const [status, setStatus] = React.useState("");
  const [reload, setReload] = React.useState(0);
  const [form, setForm] = React.useState(null);
  const submitting = React.useRef(false);

  React.useEffect(() => {
    if (demo) return;

    const controller = new AbortController();
    let active = true;

    async function load() {
      setLoading(true);
      setReady(false);
      setError("");

      try {
        const response = await fetch("/api/sections/manage", {
          cache: "no-store",
          signal: controller.signal,
        });
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Could not load sections.");
        }

        if (
          !Array.isArray(result.sections) ||
          !Array.isArray(result.strands) ||
          !Array.isArray(result.advisers)
        ) {
          throw new Error("The server returned invalid section data.");
        }

        if (active) {
          setData(result);
          setReady(true);
        }
      } catch (error) {
        if (active) {
          setError(error.message || "Could not connect to the server.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();

    return () => {
      active = false;
      controller.abort();
    };
  }, [demo, reload]);

  function open(action, section = null) {
    setError("");
    setStatus("");
    setForm({
      action,
      section,
      name: section?.name || "",
      grade: section?.grade || "Grade 11",
      strand_id: data.strands.some(
        item => item.id === section?.strand_id
      ) ? section.strand_id : "",
      adviser_id: data.advisers.some(
        item => item.id === section?.adviser_id
      ) ? section.adviser_id : "",
    });
  }

  function change(field, value) {
    setForm(current => ({ ...current, [field]: value }));
  }

  async function save(event) {
    event.preventDefault();

    if (
      demo || !form || !ready || loading ||
      submitting.current
    ) return;

    const payload = { action: form.action };

    if (form.section) {
      payload.id = form.section.id;
      payload.expected_version = form.section.assignment_version;
    }

    if (["create", "edit"].includes(form.action)) {
      Object.assign(payload, {
        name: form.name.trim(),
        grade: form.grade,
        strand_id: form.strand_id,
        adviser_id: form.adviser_id,
      });
    }

    submitting.current = true;
    setBusy(true);
    setError("");
    setStatus("");

    try {
      const response = await fetch("/api/sections/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not save the section.");
      }

      if (
        !result.section?.id ||
        (form.section && result.section.id !== form.section.id)
      ) {
        throw new Error("Reload the list to check the saved section.");
      }

      setStatus(result.message || "Section saved.");
      setForm(null);
      setReady(false);
      setReload(value => value + 1);
    } catch (error) {
      setError(error.message || "Could not connect to the server.");
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  if (demo) {
    return (
      <AdminCard>
        <h2>Official sections</h2>
        <p>Sign in as a Superadmin to manage official sections.</p>
      </AdminCard>
    );
  }

  return (
    <AdminCard>
      <h2>Official sections</h2>
      <p>
        Create official sections and assign each section’s Class Adviser.
        Deleted sections retain their records and can be restored.
      </p>

      {status && <p role="status">{status}</p>}
      {error && <p className="assessment-error" role="alert">{error}</p>}
      {loading && <p role="status">Loading official sections...</p>}

      <div className="admin-buttons">
        <AdminButton
          tone="primary"
          disabled={busy || loading || !ready || !!form}
          onClick={() => open("create")}
        >
          Create section
        </AdminButton>
        <AdminButton
          tone="plain"
          disabled={busy || loading}
          onClick={() => {
            setForm(null);
            setReady(false);
            setReload(value => value + 1);
          }}
        >
          Reload list
        </AdminButton>
      </div>

      {ready && !data.advisers.length && (
        <p>
          An active Admin account is required before assigning a Class Adviser.
        </p>
      )}
      {ready && !data.strands.length && (
        <p>Create or restore a strand before creating a section.</p>
      )}

      {form && (
        <form className="spec-form" onSubmit={save} aria-busy={busy}>
          <h3>
            {{
              create: "Create section",
              edit: "Edit section",
              delete: "Delete section?",
              restore: "Restore section?",
            }[form.action]}
          </h3>

          {["create", "edit"].includes(form.action) ? (
            <>
              <AdminField
                label="Section name"
                value={form.name}
                maxLength={40}
                required
                disabled={busy}
                onChange={event => change("name", event.target.value)}
              />

              <AdminField label="Grade level">
                <select
                  value={form.grade}
                  required
                  disabled={busy}
                  onChange={event => change("grade", event.target.value)}
                >
                  <option>Grade 11</option>
                  <option>Grade 12</option>
                </select>
              </AdminField>

              <AdminField label="Strand">
                <select
                  value={form.strand_id}
                  required
                  disabled={busy}
                  onChange={event => change("strand_id", event.target.value)}
                >
                  <option value="">Choose strand</option>
                  {data.strands.map(item => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </AdminField>

              <AdminField label="Class Adviser">
                <select
                  value={form.adviser_id}
                  required
                  disabled={busy}
                  onChange={event => change("adviser_id", event.target.value)}
                >
                  <option value="">Choose Admin</option>
                  {data.advisers.map(item => (
                    <option key={item.id} value={item.id}>
                      {item.name || item.email} — {item.email}
                    </option>
                  ))}
                </select>
              </AdminField>

              <p>
                Section membership requires approval from the designated
                Class Adviser.
              </p>
            </>
          ) : (
            <p>
              {form.action === "delete"
                ? `Delete "${form.section.name}" from available sections? Membership and verification records will be preserved.`
                : `Restore "${form.section.name}"? Its strand and assigned adviser must still be available.`}
            </p>
          )}

          <div className="admin-buttons">
            <AdminButton
              tone="plain"
              disabled={busy}
              onClick={() => {
                setForm(null);
                setError("");
              }}
            >
              Cancel
            </AdminButton>
            <AdminButton
              type="submit"
              tone={form.action === "delete" ? "danger" : "primary"}
              disabled={busy || loading || !ready}
            >
              {busy ? "Saving..." : "Confirm"}
            </AdminButton>
          </div>
        </form>
      )}

      {!loading && ready && (
        <div className="admin-record-scroll">
          <table className="admin-table">
            <thead>
              <tr>
                {[
                  "Section", "Grade level", "Strand",
                  "Class Adviser", "Status", "Actions",
                ].map(label => (
                  <th scope="col" key={label}>{label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.sections.map(section => (
                <tr key={section.id}>
                  <th scope="row">{section.name}</th>
                  <td>{section.grade}</td>
                  <td>{section.strand}</td>
                  <td>
                    {section.adviser_name || section.adviser_email}
                    <br />
                    <small>{section.adviser_email}</small>
                    {!section.adviser_available && (
                      <p>Assign an available Admin using Edit.</p>
                    )}
                    {!section.strand_active && (
                      <p>Select an active strand using Edit.</p>
                    )}
                  </td>
                  <td>{section.deleted_at ? "Deleted" : "Active"}</td>
                  <td>
                    <div className="admin-buttons">
                      <AdminButton
                        tone="plain"
                        disabled={busy || !!form}
                        onClick={() => open("edit", section)}
                      >
                        Edit
                      </AdminButton>
                      <AdminButton
                        tone={section.deleted_at ? "primary" : "danger"}
                        disabled={busy || !!form}
                        onClick={() => open(
                          section.deleted_at ? "restore" : "delete",
                          section
                        )}
                      >
                        {section.deleted_at ? "Restore" : "Delete"}
                      </AdminButton>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!data.sections.length && <p>No official sections created yet.</p>}
        </div>
      )}
    </AdminCard>
  );
}

function SuperadminClassDirectory({ governance }) {
  const { demo, actor } = governance;
  const [classes, setClasses] = React.useState([]);
  const [view, setView] = React.useState("Archived");
  const [search, setSearch] = React.useState("");
  const [loading, setLoading] = React.useState(!demo);
  const [error, setError] = React.useState("");
  const [reload, setReload] = React.useState(0);

  React.useEffect(() => {
    if (demo) {
      setLoading(false);
      setError("");
      return;
    }

    const controller = new AbortController();
    let active = true;

    async function loadClasses() {
      setLoading(true);
      setError("");
      setClasses([]);

      try {
        const response = await fetch("/api/superadmin/classes", {
          cache: "no-store",
          signal: controller.signal,
        });

        const data = await response.json();

        if (!response.ok || !Array.isArray(data.classes)) {
          throw new Error(
            data.error || "Could not load the class directory."
          );
        }

        if (active) setClasses(data.classes);
      } catch (error) {
        if (active && error.name !== "AbortError") {
          setError(
            error.message || "Could not reach the Hub."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadClasses();

    return () => {
      active = false;
      controller.abort();
    };
  }, [demo, actor, reload]);

  if (demo) {
    return <ClassArchive {...governance} />;
  }

  const query = search.trim().toLowerCase();

  const visible = classes.filter(item =>
    (view === "All classes" || item.status === view) &&
    [
      item.subject,
      item.grade,
      item.strand,
      item.section,
      item.teacher_name,
      item.teacher_email,
    ].join(" ").toLowerCase().includes(query)
  );

  return (
    <AdminCard>
      <h2>Class directory and archives</h2>
      <p>View saved classes across all teachers.</p>

      <SpecTabs
        tabs={["Archived", "Active", "All classes"]}
        active={view}
        onChange={setView}
      />

      <div className="spec-form">
        <AdminField
          label="Search classes"
          type="search"
          placeholder="Subject, grade, strand, section, or teacher"
          value={search}
          onChange={event => setSearch(event.target.value)}
        />

        <div className="admin-buttons">
          <AdminButton
            tone="plain"
            disabled={loading}
            onClick={() => setReload(value => value + 1)}
          >
            {loading ? "Loading..." : "Refresh classes"}
          </AdminButton>

          {!loading && !error && (
            <p role="status">
              {visible.length} matching classes
            </p>
          )}
        </div>
      </div>

      {loading ? (
        <p role="status">Loading classes from the Hub...</p>
      ) : error ? (
        <p className="assessment-error" role="alert">
          {error}
        </p>
      ) : (
        <SpecTable
          headers={[
            "Subject",
            "Grade and strand",
            "Section",
            "Teacher",
            "Enrolled",
            "Status",
          ]}
          rows={visible.map(item => [
            item.id,
            item.subject,
            item.grade + " · " + item.strand,
            item.section,
            <>
              <strong>{item.teacher_name}</strong>
              <div>{item.teacher_email}</div>
            </>,
            item.enrolled_count,
            item.status,
          ])}
          empty="No classes match this view."
        />
      )}
    </AdminCard>
  );
}

function SuperadminOverview({hub,sync,syncHistory,governance,onNavigate}) {
  const {accounts,catalog,clock,reports,logs,backupSnapshots}=governance;

  const [overview, setOverview] = React.useState(null);
  const [overviewLoading, setOverviewLoading] = React.useState(
    !governance.demo
  );
  const [overviewError, setOverviewError] = React.useState("");
  const [overviewReload, setOverviewReload] = React.useState(0);

  React.useEffect(() => {
    if (governance.demo) {
      setOverviewLoading(false);
      setOverviewError("");
      return;
    }

    const controller = new AbortController();
    let active = true;

    async function loadOverview() {
      setOverviewLoading(true);
      setOverviewError("");
      setOverview(null);

      try {
        const response = await fetch("/api/superadmin/overview", {
          cache: "no-store",
          signal: controller.signal,
        });

        const data = await response.json();
        const counts = data.overview;

        if (!response.ok) {
          throw new Error(
            data.error || "Could not load the overview."
          );
        }

        if (
          !counts ||
          ![
            counts.active_users,
            counts.active_classes,
            counts.open_bug_reports,
          ].every(value => Number.isInteger(value) && value >= 0)
        ) {
          throw new Error(
            "The Hub returned invalid overview counts."
          );
        }

        if (active) setOverview(counts);
      } catch (error) {
        if (active && error.name !== "AbortError") {
          setOverviewError(
            error.message || "Could not reach the Hub."
          );
        }
      } finally {
        if (active) setOverviewLoading(false);
      }
    }

    loadOverview();

    return () => {
      active = false;
      controller.abort();
    };
  }, [governance.demo, governance.actor, overviewReload]);

  const openBugs = governance.demo
    ? reports.filter(item =>
        item.kind !== "Feedback" && item.status !== "Resolved"
      ).length
    : overview?.open_bug_reports ?? null;

  const activeUsers = governance.demo
    ? Object.values(accounts).filter(account =>
        !account.suspended && !account.deletedAt && !account.purged
      ).length
    : overview?.active_users ?? null;

  const activeClasses = governance.demo
    ? catalog.filter(entry =>
        classLifecycle(entry, clock) === "Active"
      ).length
    : overview?.active_classes ?? null;
  const backup = governance.demo
    ? backupSnapshots["Cloud & Storage"]
    : null;
  const lastSync=sync.lastSyncedAt ? timestamp(sync.lastSyncedAt)+" PHT" : "Awaiting first sync";
  const peak=Math.max(1,...syncHistory.map(sample=>sample.pending));
  const attention=[
    [sync.failed,sync.failed===1 ? "Failed sync record" : "Failed sync records",superadminSync],
    [sync.pending,sync.pending===1 ? "Record queued for sync" : "Records queued for sync",superadminSync],
    [openBugs,openBugs===1 ? "Open bug report" : "Open bug reports","Support triage"]
  ].filter(([count])=>count>0);

  return <div className="superadmin-dashboard">
    <section className="superadmin-hero" aria-labelledby="overview-snapshot">
      <div className="superadmin-hero-inner">
        <div className="superadmin-health-heading">
          <h2 id="overview-snapshot">{hub?.name || "Workspace summary"}</h2>
        </div>
        <dl className="superadmin-summary">
          {[
            ["Last hub sync", lastSync],
            ["Active users", activeUsers],
            ["Active classes", activeClasses],
            ["Open bug reports", openBugs],
          ].map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value ?? "—"}</dd>
            </div>
          ))}
        </dl>

        {!governance.demo && (
          <div>
            <AdminButton
              tone="plain"
              disabled={overviewLoading}
              onClick={() =>
                setOverviewReload(value => value + 1)
              }
            >
              {overviewLoading ? "Loading..." : "Refresh overview"}
            </AdminButton>

            {overviewLoading && (
              <p role="status">Loading counts from the Hub...</p>
            )}

            {overviewError && (
              <p role="alert">{overviewError}</p>
            )}
          </div>
        )}
      </div>
    </section>
    <div className="superadmin-dashboard-panels">
      <AdminCard className="superadmin-attention">
        <h2>Needs attention</h2>
        {attention.length ? <ul className="superadmin-attention-list">
          {attention.map(([count,label,destination])=><li key={label}>
            <button type="button" className="superadmin-row" onClick={()=>onNavigate(destination)}>
              <span>{label}</span><strong>{count}</strong>
            </button>
          </li>)}
        </ul> : (
          <p>
            {!governance.demo && !overview
              ? "Account and support counts are not available yet."
              : "No failed syncs, pending records, or open bugs."}
          </p>
        )}
      </AdminCard>
      <AdminCard className="superadmin-chart">
        <h2>Sync activity</h2>
        <p>Recent pending record counts in this preview</p>
        {syncHistory.some(sample=>sample.pending) || sync.failed ? <ol className="superadmin-queue-chart" aria-label="Sync queue samples in chronological order">
          {syncHistory.map(({time,pending},index)=><li key={time+"-"+index}>
            <span className="superadmin-queue-track" aria-hidden="true"><progress value={pending} max={peak}/></span>
            <strong>{pending}</strong>
            <time dateTime={new Date(time).toISOString()} title={timestamp(time)+" PHT"}>
              {new Intl.DateTimeFormat("en-PH",{hour:"2-digit",minute:"2-digit",hour12:false,timeZone:"Asia/Manila"}).format(time)}
            </time>
          </li>)}
        </ol> : <EmptyState kind="sync"/>}
      </AdminCard>
      <AdminCard className="superadmin-storage">
        <h2>Storage &amp; backups</h2>
        <p>{backup ? "Last backup · "+timestamp(backup.time)+" PHT" : "Awaiting first backup"}</p>
        {backup && <p>{backup.count} records included</p>}
        <AdminButton tone="plain" onClick={()=>onNavigate("Cloud & Storage")}>View storage and backups</AdminButton>
      </AdminCard>
    </div>
    <AccountActivityLog
      demo={governance.demo}
      actor={governance.actor}
      previewLogs={logs}
    />
  </div>;
}

function SuperadminTabs({section,tabs,page,onNavigate}) {
  return <nav className="superadmin-tabs" aria-label={`${section} pages`}>
    {tabs.map(([destination,label=destination])=><button key={destination} type="button"
      aria-current={page===destination ? "page" : undefined} onClick={()=>onNavigate(destination)}>{label}</button>)}
  </nav>;
}

function SuperadminProfile({sync,onNavigate,onRequestLogout,onInvite,onAccountSettings,account,email}) {
  return <>
    <AdminCard className="admin-profile superadmin-profile">
      <span className="admin-avatar" aria-hidden="true">SA</span>
      <div><h2>{account?.name || "Superadmin account"}</h2><p>{email || "System administration"}</p></div>
      <span className="admin-pill">Superadmin</span>
    </AdminCard>
    <div className="admin-grid portal-profile-panels">
      <ProfileInformation profile={account?.profile} email={email} role="Superadmin" status={account ? "Active" : undefined}
        uuid={account?.user_uuid} verified={account?.emailVerified} onVerification={()=>onAccountSettings("Email Verification")}/>
      <div className="admin-stack">
      <AdminCard className="portal-profile-support">
        <PortalPanelHeading label="System status" title="Hub & Sync"/>
        <PortalDetails rows={[["Pending records",sync.pending],["Failed syncs",sync.failed]]}/>
        <AdminButton tone="plain" onClick={()=>onNavigate(superadminSync)}>View synchronization</AdminButton>
      </AdminCard>
      <AdminCard>
        <PortalPanelHeading label="Security & access" title="Account Settings"/>
        <div className="admin-rows">
          {accountSettings.filter(([label])=>label!=="Email Verification").map(([label,hint])=><PortalSetting key={label} label={label} description={hint}
            onClick={()=>onAccountSettings(label)} dialog/>)}
          <PortalSetting label="Admins & Permissions" description="Manage access" onClick={()=>onNavigate("Users & Academic Structure")}/>
          <PortalSetting label="Activity logs" description="Review activity" onClick={()=>onNavigate(superadminHome)}/>
          <PortalSetting label="Invite staff" description="Create an invite code" onClick={onInvite} dialog/>
        </div>
        <AdminButton tone="primary superadmin-settings-signout" aria-haspopup="dialog" onClick={onRequestLogout}>Sign out</AdminButton>
      </AdminCard>
      </div>
    </div>
  </>;
}

function SuperadminInvite({onCreate,onClose}) {
  const [code,setCode] = React.useState("");
  const [error,setError] = React.useState("");
  const [busy,setBusy] = React.useState(false);

  async function submit(event) {
    event.preventDefault();
    if(busy)return;
    const fields = new FormData(event.currentTarget);
    const email = fields.get("email").trim().toLowerCase();
    if (!acceptsEmail(fields.get("role"),email)) return setError(emailDomainMessage(fields.get("role")));
    setBusy(true);
    setError("");
    try {
      const inviteCode=await onCreate(fields.get("role"),email);
      if(!inviteCode)setError("An account already exists for that email.");
      else setCode(inviteCode);
    } catch (error) {
      setError(
        error.message ||
        "Could not generate an invite code. Try again while connected to the Hub."
      );
    }
    finally {setBusy(false);}
  }

  return <>
    <h2 id="superadmin-dialog-title">{code ? "Staff invite ready" : "Invite staff"}</h2>
    {code ? <>
      <p>
  Share this single-use code privately with the recipient.
  Hub invitations expire after 24 hours and remain valid after refresh.
  Creating a replacement invitation for the same email invalidates
  the previous code. Demo invitations last only until refresh.
</p>
      <div className="superadmin-modal-card">
        <AdminField label="Invite code" readOnly value={code} onFocus={event=>event.currentTarget.select()}/>
      </div>
      <div className="admin-buttons"><AdminButton tone="primary" onClick={onClose}>Done</AdminButton></div>
    </> : <form onSubmit={submit}>
      <div className="superadmin-modal-card">
        <AdminField label="Staff email" type="email" name="email" required/>
        <AdminField label="Portal role"><select name="role"><option>Admin</option><option>Superadmin</option></select></AdminField>
        {error && <p className="staff-invite-error" role="alert">{error}</p>}
      </div>
      <div className="admin-buttons"><AdminButton type="submit" tone="primary" disabled={busy}>Create invite</AdminButton>
        <AdminButton tone="plain" disabled={busy} onClick={onClose}>Cancel</AdminButton></div>
    </form>}
  </>;
}

function SuperadminActions({actions,onSelect,actionDisabled=()=>false,label="Actions",className=""}) {
  const trigger=React.useRef(null);
  const popup=React.useRef(null);
  const id=React.useId();
  const [open,setOpen]=React.useState(false);
  React.useEffect(()=>{
    const menu=popup.current;
    const update=()=>setOpen(menu.matches(":popover-open"));
    const closeOnMove=event=>{
      if(menu.matches(":popover-open") && (!(event.target instanceof Node) || !menu.contains(event.target)))menu.hidePopover();
    };
    menu.addEventListener("toggle",update);
    window.addEventListener("scroll",closeOnMove,true);
    window.addEventListener("resize",closeOnMove);
    return ()=>{
      menu.removeEventListener("toggle",update);
      window.removeEventListener("scroll",closeOnMove,true);
      window.removeEventListener("resize",closeOnMove);
    };
  },[]);
  function position() {
    const anchor=trigger.current.getBoundingClientRect();
    const menu=popup.current;
    const {innerWidth,innerHeight}=window;
    menu.style.left=Math.max(8,Math.min(anchor.right-menu.offsetWidth,innerWidth-menu.offsetWidth-8))+"px";
    menu.style.top=(anchor.bottom+menu.offsetHeight+6<=innerHeight-8 ? anchor.bottom+6 : Math.max(8,anchor.top-menu.offsetHeight-6))+"px";
  }
  function toggle() {
    const menu=popup.current;
    if(menu.matches(":popover-open"))menu.hidePopover();
    else {
      trigger.current.focus({preventScroll:true});
      menu.showPopover({source:trigger.current});
      position();
      menu.querySelector("button:not(:disabled)")?.focus({preventScroll:true});
    }
  }
  return <div className={["superadmin-actions-menu",className].filter(Boolean).join(" ")}>
    <button type="button" className="superadmin-actions-trigger" ref={trigger} aria-expanded={open} aria-controls={id} aria-label={label} title={label} onClick={toggle}>
      <SuperadminIcon name="more"/>
    </button>
    <div id={id} ref={popup} popover="auto" className="superadmin-actions-popup">
      {actions.map(action=><button type="button" key={action} className="superadmin-row" disabled={actionDisabled(action)} onClick={()=>{
        popup.current.hidePopover();
        trigger.current.focus();
        onSelect(action);
      }}>{action}</button>)}
    </div>
  </div>;
}

function SuperadminPortal({hub,sync,syncHistory,onSyncPending,onRequestLogout,onCreateInvite,governance,notificationHistory}) {
  const [page, setPage] = React.useState(() => {
    try {
      const saved = sessionStorage.getItem("paezhub.superadmin.page");

      const allowed = [
        ...superadminPrimary.flatMap(([, , destinations]) =>
          destinations.map(([destination]) => destination)
        ),
        superadminProfile,
        superadminNotifications,
      ];

      return allowed.includes(saved) ? saved : superadminHome;
    } catch {
      return superadminHome;
    }
  });

  React.useEffect(() => {
    try {
      sessionStorage.setItem("paezhub.superadmin.page", page);
    } catch {}
  }, [page]);
  const [panel,setPanel] = React.useState(null);
  const [supportReport,setSupportReport] = React.useState(null);
  const [filter,setFilter] = React.useState("All");
  const dialog = React.useRef(null);
  const [section,,tabs=[]] = superadminPrimary.find(([, , destinations])=>destinations.some(([destination])=>page===destination)) ?? [];
  const moreIsCurrent = superadminMoreSections.some(([label])=>section===label);
  const updates=notificationDetails([
    ...governance.reports.map(item=>({
      id:"report-"+item.id,category:"Support and feedback",title:(item.kind==="Feedback" ? "New feedback: " : "New bug report: ")+item.summary,
      detail:item.reporter+" · "+item.role,label:"Open support and feedback",when:item.time,destination:"Support triage",reportId:item.id
    })),
    ...(sync.runs || []).map(batch=>({
      id:"sync-"+batch.time,category:"Synchronization",title:batch.failed ? "Sync batch needs review" : "Sync batch completed",
      detail:batch.hub+" · "+batch.by+" · "+batch.count+" synced, "+batch.failed+" failed or conflicted",
      label:"Open Hubs & Sync",when:batch.time,destination:superadminSync
    })),
    ...(sync.failed && !sync.runs?.[0]?.failed ? [{
      id:"failed-sync-"+sync.failed,category:"Synchronization",title:"Sync needs review",
      detail:sync.failed+" failed or conflicted records",label:"Open Hubs & Sync",destination:superadminSync
    }] : []),
    ...governance.logs.flatMap(item=>{
      if(["Auto-archived class","Purged expired classes","Purged expired accounts"].includes(item.action))return [{
        id:item.id,category:"Data lifecycle",title:item.action,
        detail:item.action==="Auto-archived class" ? item.detail : item.detail+" "+(item.action.endsWith("classes") ? "classes" : "accounts"),
        when:item.time,label:"View archives",destination:item.action.endsWith("accounts") ? "Users & Academic Structure" : "Class archives"
      }];
      if(["Demote access","Suspend account"].includes(item.action))return [{
        id:item.id,category:"People & access",title:item.action==="Demote access" ? "Role demotion" : "Account suspended",
        detail:item.name+" · "+item.detail,when:item.time,label:"Open people directory",destination:"Users & Academic Structure"
      }];
      return [];
    })
  ]);
  const notifications = useNotificationFeed(
  updates,
  "Superadmin:" + governance.actor,
  notificationHistory,
  Boolean(governance.actor)
);

  React.useEffect(()=>{
    if (panel && !dialog.current.open) dialog.current.showModal();
    if (!panel && dialog.current.open) dialog.current.close();
  },[panel]);

  function close() {
    setPanel(null);
  }

  function navigate(destination) {
    close();
    if(destination!=="Support triage")setSupportReport(null);
    setPage(destination);
    window.scrollTo(0,0);
  }

  return <div className="admin-shell superadmin-shell">
    <nav className="admin-nav superadmin-nav" aria-label="Superadmin navigation">
      <button className="admin-mark" type="button" onClick={()=>navigate(superadminHome)} aria-label="System Overview">
        <SystemLogo alt=""/>
      </button>
      <div className="admin-nav-primary">
        {superadminPrimary.map(([label,icon,[[destination]]],index)=><button type="button" key={label}
          className={index>=3 ? "superadmin-desktop-section" : undefined}
          aria-label={label} title={label} aria-current={section===label ? "true" : undefined}
          onClick={()=>{ if (section!==label) navigate(destination); }}>
          <span><SuperadminIcon name={icon}/></span>
          <b className="superadmin-desktop-label">{label}</b>
          <b className="superadmin-mobile-label">{superadminMobileLabels[label] ?? label}</b>
        </button>)}
      </div>
      <button className="superadmin-more-tab" type="button" aria-haspopup="dialog"
        aria-expanded={panel===superadminMorePanel} aria-current={moreIsCurrent ? "true" : undefined}
        onClick={()=>setPanel(superadminMorePanel)}>
        <span><SuperadminIcon name="more"/></span>More
      </button>
      <div className="admin-nav-account">
        <button className="admin-nav-logout" type="button" aria-label="Sign out" title="Sign out" aria-haspopup="dialog" onClick={onRequestLogout}>
          <img src="/assets/paez-nav-logout.svg" alt=""/>
        </button>
        <button type="button" aria-current={page===superadminProfile ? "page" : undefined} onClick={()=>navigate(superadminProfile)}>
          <span><AdminIcon name="Profile"/></span>Profile
        </button>
      </div>
    </nav>
    <main className="admin-main">
      <WorkspaceHeader portal="Superadmin Portal" title={page} unread={notifications.unread}
        current={page===superadminNotifications} onOpen={()=>navigate(superadminNotifications)}/>
      {tabs.length > 1 && <SuperadminTabs key={section} section={section} tabs={tabs} page={page} onNavigate={navigate}/>}
      <div key={page} className="portal-page-content">
      {page===superadminHome ? <SuperadminOverview hub={hub} sync={sync} syncHistory={syncHistory} governance={governance} onNavigate={navigate}/> :
        page===superadminSync ? <EdgeHubSnapshot hub={hub} sync={sync} onSyncPending={onSyncPending}/> :
        page==="Users & Academic Structure" ? <PeopleDirectory {...governance}/> :
        page==="Strand management" ? <SuperadminStrands demo={governance.demo}/> :
        page==="Section management" ? <SuperadminSections demo={governance.demo}/> :
        page==="Class archives" ? <SuperadminClassDirectory governance={governance}/> :
        page==="Cloud & Storage" ? (
          <InfrastructureSettings demo={governance.demo}/>
        ) :
        page==="Support triage" ? <SupportDesk {...governance} initialReport={supportReport}/> :
        page===superadminProfile ? <SuperadminProfile sync={sync} onNavigate={navigate} onRequestLogout={onRequestLogout}
          onInvite={()=>setPanel("Invite staff")} account={governance.accounts[governance.actor]} email={governance.actor}
          onAccountSettings={setPanel}/> :
        page===superadminNotifications ? <NotificationFeed items={notifications.items} filter={filter}
          topic="Governance, support, and sync updates" onFilter={setFilter} onReadAll={notifications.markAllRead} onClear={()=>setPanel("Clear notifications")}
          onOpen={item=>{notifications.markRead(item.id);if(item.reportId)setSupportReport(item.reportId);if(item.destination)navigate(item.destination);}}/> : null}
      </div>
    </main>
    <dialog ref={dialog} className="admin-dialog superadmin-modal"
      aria-labelledby="superadmin-dialog-title"
      onCancel={close}>
      {accountSettings.some(([kind])=>kind===panel) ? <>
        <h2 id="superadmin-dialog-title">{panel}</h2>
        <AccountSettings
          key={panel}
          kind={panel}
          account={governance.accounts[governance.actor]}
          email={governance.actor}
          verify={governance.verifyActor}
          onSave={async changes => {
            await governance.updateAccount(changes, panel);
            close();
          }}
          onClose={close}
        />
      </> : panel==="Invite staff" ? <SuperadminInvite onCreate={onCreateInvite} onClose={close}/> :
        panel===superadminMorePanel ? <>
        <h2 id="superadmin-dialog-title">More sections</h2>
        <div className="superadmin-modal-card superadmin-more-links">
          {superadminMoreSections.map(([label,icon,[[destination]]])=><button key={label} type="button"
            aria-current={section===label ? "true" : undefined} onClick={()=>section===label ? close() : navigate(destination)}>
            <SuperadminIcon name={icon}/>{label}
          </button>)}
        </div>
        <div className="admin-buttons"><AdminButton tone="primary" onClick={close}>Close</AdminButton></div>
      </> : panel==="Clear notifications" && <>
        <h2 id="superadmin-dialog-title">Clear all notifications?</h2>
        <div className="superadmin-modal-card">This clears the notification list in this preview.</div>
        <div className="admin-buttons">
          <AdminButton tone="primary" onClick={()=>{notifications.clear();close();}}>Clear all</AdminButton>
          <AdminButton tone="plain" onClick={close}>Cancel</AdminButton>
        </div>
      </>}
    </dialog>
  </div>;
}
