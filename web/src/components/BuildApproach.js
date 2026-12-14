import { FaCode, FaDatabase, FaRobot, FaCheckCircle } from "react-icons/fa";
import styles from "./BuildApproach.module.css";

const STEPS = [
  { icon: FaCode, title: "Understand the problem", text: "Start with the user and the task. Shape the interface and workflow around what the software needs to make easier." },
  { icon: FaDatabase, title: "Build across the stack", text: "Connect the frontend, backend and database with clear responsibilities and practical data flows." },
  { icon: FaRobot, title: "Use AI with care", text: "Use AI tools to accelerate research and implementation, then review suggestions against the requirements." },
  { icon: FaCheckCircle, title: "Validate the result", text: "Check the code, data and real behaviour so the finished feature works beyond the first successful screen." },
];

export default function BuildApproach() {
  return (
    <section id="approach" className="section">
      <div className="container">
        <span className="eyebrow reveal">How I work</span>
        <h2 className="section-title reveal">
          <span className="t-light">From problem</span>
          <span className="t-accent">to working software</span>
        </h2>
        <p className="section-sub reveal">AI helps me move faster; engineering judgment and validation keep the result useful.</p>
        <div className={styles.grid}>
          {STEPS.map(({ icon: Icon, title, text }, index) => (
            <article className={`glass glass-hover ${styles.card} reveal`} key={title} style={{ transitionDelay: `${index * 0.07}s` }}>
              <span className={styles.icon}><Icon aria-hidden="true" /></span>
              <span className={styles.number}>0{index + 1}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
