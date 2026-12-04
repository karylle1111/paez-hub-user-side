export default function ExemptionRequestStatus() {
  const {exemptionRequests}=React.useContext(State);
  return (
    <div className="screen-264-1909-exemption-request-status" data-node-id="264:1909" data-name="Exemption Request Status">
      <p className="screen-264-1909-p" data-node-id="264:1910">
        Exemption Request Status
      </p>
      {exemptionRequests.length ? exemptionRequests.map(request=><div className="screen-264-1909-current-status" key={request.id}>
        <strong className="screen-264-1909-p-3">{request.assessmentTitle}</strong>
        <p className="screen-264-1909-p-4">{request.classLabel} · {request.approvedAt ? "Approved" : "Waiting for teacher review"}</p>
        <p className="screen-264-1909-p-4">{request.reason}</p>
        {request.file && <p className="screen-264-1909-p-4">{request.file.name}</p>}
      </div>) : <p className="screen-264-1909-p-5">You have no exemption requests.</p>}
      <button className="screen-264-1909-done" data-node-id="264:1916" data-name="Done">
        <p className="screen-264-1909-p-6" data-node-id="264:1917">
          Done
        </p>
      </button>
    </div>
  );
}
