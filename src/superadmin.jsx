const superadminHome = "System Overview";
const superadminSync = "Edge Hub & Sync Snapshot";
const superadminNotifications = "Notifications";
const superadminProfile = "Profile";
const demoHub = {name:"PAEZ-HUB-01",model:"Intel Core i5-8400T Mini PC",cloudCapacityMB:5000,
  diagnostics:[["Apache, MySQL, and Redis","Under evaluation"],["Local DNS router","Under evaluation"],["Cloud API latency","Under evaluation"]]};
const superadminPrimary = [
  ["Overview", "home", [[superadminHome]]],
  ["Hubs & Sync", "hubs", [[superadminSync]]],
  ["People & Access", "people", [["Users & Academic Structure","People directory"],["Class archives"]]],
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
    <AdminCard><h2>Last sync batch</h2>
      {sync.batch ? <>
        <p>{sync.batch.submissions} submissions, {sync.batch.auditLogs} audit logs, and {sync.batch.profiles} account updates</p>
        <p>{sync.batch.failed} failed in the last completed batch</p>
      </> : <p>No sync batches completed this session.</p>}
      {!sync.pending && !sync.failed && <EmptyState kind="sync"/>}
      {localEdge && <><p>{sync.pending} records in the local preview queue</p>
        <AdminButton tone="primary" disabled={!sync.pending && !sync.failed} onClick={onSyncPending}>{sync.failed ? "Sync now and retry failures" : "Sync now"}</AdminButton>
      </>}
    </AdminCard>
  </>;
}

function SuperadminOverview({hub,sync,syncHistory,governance,onNavigate}) {
  const {accounts,catalog,clock,reports,logs,backupSnapshots}=governance;
  const openBugs=reports.filter(item=>item.kind!=="Feedback" && item.status!=="Resolved").length;
  const activeUsers=Object.values(accounts).filter(account=>["Student","Admin"].includes(account.role) && !account.suspended && !account.deletedAt && !account.purged).length;
  const activeClasses=catalog.filter(entry=>classLifecycle(entry,clock)==="Active").length;
  const backup=backupSnapshots["Cloud & Storage"];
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
          {[["Last hub sync",lastSync],["Active users",activeUsers],["Active classes",activeClasses],["Open bug reports",openBugs]].map(([label,value])=>
            <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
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
        </ul> : <p>No failed syncs, pending records, or open bugs.</p>}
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
    <ActivityLog logs={logs}/>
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
      <ProfileInformation profile={account?.profile} email={email} role="Superadmin" status={account ? "Active" : "Demo workspace"}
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
    } catch {setError("Could not generate an invite code. Try again while connected to the Hub.");}
    finally {setBusy(false);}
  }

  return <>
    <h2 id="superadmin-dialog-title">{code ? "Staff invite ready" : "Invite staff"}</h2>
    {code ? <>
      <p>Share this single-use code with the recipient. It works in this preview until you refresh.</p>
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
  const [page,setPage] = React.useState(superadminHome);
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
  const notifications=useNotificationFeed(updates,"Superadmin:"+governance.actor,notificationHistory);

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
        <img src="/assets/paez-rail-mark.png" width="46" height="46" alt=""/>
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
        page==="Class archives" ? <ClassArchive {...governance}/> :
        page==="Cloud & Storage" ? <InfrastructureSettings hub={hub} sync={sync} materials={governance.materials}
          backup={governance.backupSnapshots[page]} onBackup={()=>governance.previewBackup(page)}/> :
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
        <AccountSettings key={panel} kind={panel} account={governance.accounts[governance.actor]} email={governance.actor} verify={governance.verifyActor}
          onSave={changes=>{governance.updateAccount(changes,panel);close();}} onClose={close}/>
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
