export default function ExemptionTokenRequestSubmittedPopup() {
  const {demo}=React.useContext(State);
  return (
    <div className="screen-264-1603-exemption-token-request-submitted-popup" data-node-id="264:1603" data-name="Exemption token · Request submitted popup">
      <p className="screen-264-1603-p" data-node-id="264:1604">
        {demo ? "REQUEST SENT" : "EXEMPTION REQUEST"}
      </p>
      <p className="screen-264-1603-p-2" data-node-id="264:1605">
        {demo ? "Sent to Prof. Santos" : "Request saved for this session"}
      </p>
      <p className="screen-264-1603-p-3" data-node-id="264:1606">
        {demo ? "Your exemption request has been submitted for review. Any message and supporting attachment are included with your request." :
          "Your reason and any attached file are available in the request status."}
      </p>
      <p className="screen-264-1603-p-4" data-node-id="264:1607">
        {demo ? "Your token will only be available after approval." : "Delivery to your teacher requires a connected school workspace."}
      </p>
      <button className="screen-264-1603-close-confirmation" data-node-id="264:1608" data-name="Close confirmation">
        <p className="screen-264-1603-p-5" data-node-id="264:1609">
          Done
        </p>
      </button>
      <button className="screen-264-1603-view-request-status" data-node-id="264:1610" data-name="View request status">
        <p className="screen-264-1603-p-6" data-node-id="264:1611">
          View request status
        </p>
      </button>
    </div>
  );
}
