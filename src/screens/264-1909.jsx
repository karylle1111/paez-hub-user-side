export default function ExemptionRequestStatus() {
  const {demo,exemptionRequest}=React.useContext(State);
  return (
    <div className="screen-264-1909-exemption-request-status" data-node-id="264:1909" data-name="Exemption Request Status">
      <p className="screen-264-1909-p" data-node-id="264:1910">
        Exemption Request Status
      </p>
      <div className="screen-264-1909-current-status" data-node-id="264:1911" data-name="CURRENT STATUS">
        <p className="screen-264-1909-p-2" data-node-id="264:1912">
          CURRENT STATUS
        </p>
        <p className="screen-264-1909-p-3" data-node-id="264:1913">
          {demo ? "Pending review" : exemptionRequest ? "Saved in this session" : "No request saved"}
        </p>
        {(demo || exemptionRequest) && <p className="screen-264-1909-p-4" data-node-id="264:1914">
          {demo ? "Sent to Prof. Santos" : exemptionRequest.reason}
        </p>}
        {exemptionRequest?.attachment && <p className="screen-264-1909-p-4">{exemptionRequest.attachment.name}</p>}
      </div>
      <p className="screen-264-1909-p-5" data-node-id="264:1915">
        {demo ? "Approval and any issued token will appear here after review." : "Delivery to your teacher requires a connected school workspace."}
      </p>
      <button className="screen-264-1909-done" data-node-id="264:1916" data-name="Done">
        <p className="screen-264-1909-p-6" data-node-id="264:1917">
          Done
        </p>
      </button>
    </div>
  );
}
