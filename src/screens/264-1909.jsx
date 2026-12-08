export default function ExemptionRequestStatus() {
  const {exemptionRequests}=React.useContext(State);
  return (
    <div className="screen-264-1909-exemption-request-status" data-node-id="264:1909" data-name="Exemption Request Status">
      <p className="screen-264-1909-p" data-node-id="264:1910">
        Exemption Request Status
      </p>
      {exemptionRequests.length ? exemptionRequests.map(request=><div className="screen-264-1909-current-status" key={request.id}>
        <strong className="screen-264-1909-p-3">{request.assessmentTitle}</strong>
        <p className="screen-264-1909-p-4">{request.classLabel} · {request.status || (request.approvedAt ? "Approved" : "Waiting for teacher review")}</p>
        <p className="screen-264-1909-p-4">{request.reason}</p>
        {request.reviewNote && (
  <p className="screen-264-1909-p-4">
    Teacher's note: {request.reviewNote}
  </p>
)}
        {request.tokenStartsAt && request.tokenExpiresAt && (
  <>
    <p className="screen-264-1909-p-4">
      Make-up window: {timestamp(request.tokenStartsAt)} –{" "}
      {timestamp(request.tokenExpiresAt)} PHT
    </p>

    <p className="screen-264-1909-p-4">
      Token status: {
        request.tokenRevokedAt
          ? "Revoked"
          : request.tokenUsedAt
            ? "Used"
            : Date.now() >= request.tokenExpiresAt
              ? "Expired"
              : Date.now() < request.tokenStartsAt
                ? "Not started"
                : "Available"
      }
    </p>
  </>
)}

{(request.supportingFileName || request.file?.name) && (
  <p className="screen-264-1909-p-4">
    Supporting file: {request.supportingFileName || request.file?.name}
  </p>
)}
      </div>) : <p className="screen-264-1909-p-5">You have no exemption requests.</p>}
      <button className="screen-264-1909-done" data-node-id="264:1916" data-name="Done">
        <p className="screen-264-1909-p-6" data-node-id="264:1917">
          Done
        </p>
      </button>
    </div>
  );
}
