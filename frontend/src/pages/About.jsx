import { ArrowRight, Bot, Cloud, Database, Globe, Server, Shield } from 'lucide-react';

export default function About() {
  return (
    <>
      <section className="hero" style={{ gridTemplateColumns: '1fr' }}>
        <div><span className="pill">AWS Winter Hacks · Environmental Hacks</span>
          <h2 style={{ maxWidth: '22ch' }}>Don’t just check the air. Check whether the data deserves your trust.</h2>
          <p>Air-quality apps show a number. AirWindow also shows how old it is, how far away it was measured and what is missing, then turns that into a Data Trust Score you can inspect.</p></div>
      </section>
      <section className="grid2">
        <div className="card"><h2>The three things we keep apart</h2>
          <ul className="reasons" style={{ marginTop: 10 }}><li><b>Air quality</b> – the AQI and pollutant values.</li><li><b>Confidence</b> – the Data Trust Score for that reading.</li><li><b>Recommendation</b> – what to do, with reasons.</li></ul>
          <p className="sub" style={{ marginTop: 12 }}>A high trust score is never a statement that the air is clean or safe.</p></div>
        <div className="card"><h2><Shield size={18} style={{ verticalAlign: -3 }} /> Data integrity</h2>
          <ul className="reasons" style={{ marginTop: 10 }}><li>Source: Open-Meteo Air Quality API – <b>model-based</b> estimates, not physical station readings.</li><li>“Distance” is the gap between your ground and the model grid cell used. No station locations are invented.</li><li>Every screen labels data as live, cached or demonstration.</li><li>Future values only appear when the model forecast supplies them, and are labelled as forecasts.</li></ul></div>
      </section>
      <section className="card"><h2>How a request travels through AWS</h2><p className="sub">Real services, deployed with AWS SAM.</p>
        <div className="flow">
          <div className="node"><b><Globe size={15} style={{ verticalAlign: -2 }} /> React app</b><small>Hosted on AWS Amplify</small></div><ArrowRight className="arrow" />
          <div className="node aws"><b><Cloud size={15} style={{ verticalAlign: -2 }} /> API Gateway</b><small>HTTP API, CORS, GET routes</small></div><ArrowRight className="arrow" />
          <div className="node aws"><b><Server size={15} style={{ verticalAlign: -2 }} /> Lambda</b><small>Routing, Trust Engine, recommendations</small></div><ArrowRight className="arrow" />
          <div className="node aws"><b><Database size={15} style={{ verticalAlign: -2 }} /> DynamoDB</b><small>Locations, hourly observations, trust snapshots</small></div>
        </div>
        <p className="sub" style={{ marginTop: 14, marginBottom: 0 }}>Lambda also calls the Open-Meteo API, saves what it receives to DynamoDB, and falls back to the newest stored observation if the upstream call fails, labelling it “cached”.</p>
      </section>
      <section className="card"><h2><Bot size={18} style={{ verticalAlign: -3 }} /> AI assistance disclosure</h2>
        <p style={{ marginTop: 8 }}>Claude was used as an AI coding assistant to generate and iterate on this project, with ChatGPT used for planning where applicable. The generated code was reviewed, tested and integrated by the team; it was not all written by hand. See ATTRIBUTION.md for libraries, APIs and licences.</p></section>
    </>
  );
}
