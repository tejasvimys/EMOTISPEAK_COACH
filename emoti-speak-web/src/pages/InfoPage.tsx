import { Link } from 'react-router-dom'

export function InfoPage() {
  return (
    <section className="stack">
      <div className="page-card stack">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <h1 className="page-title">About EmotiSpeak Coach</h1>
          <Link className="helper-link" to="/login">Back to login</Link>
        </div>

        <div className="stack">
          <div>
            <strong>What is EmotiSpeak Coach?</strong>
            <p className="page-subtitle" style={{ marginTop: '0.4rem' }}>
              EmotiSpeak Coach is a home practice app that helps children aged 4–10 work on speech sounds through short,
              game-like sessions. It turns traditional articulation homework like practicing R or S words into an engaging,
              child-friendly experience with simple feedback, stars, and celebrations.
            </p>
          </div>

          <div>
            <strong>How should I use it?</strong>
            <p className="page-subtitle" style={{ marginTop: '0.4rem' }}>
              Use EmotiSpeak Coach alongside your child&apos;s regular speech therapy. Your child&apos;s speech-language pathologist
              can suggest which sounds to practice and how often. At home, aim for short sessions of 5–10 minutes several
              times per week, in a quiet space with minimal distractions.
            </p>
          </div>

          <div>
            <strong>What does the app measure?</strong>
            <p className="page-subtitle" style={{ marginTop: '0.4rem' }}>
              The app tracks which sounds and words your child practices, how often they practice, and how accurately the app
              thinks the words were produced. It also shows stars and summaries to help children see their progress and stay
              motivated.
            </p>
          </div>
        </div>
      </div>

      <div className="page-card stack">
        <h2 className="page-title">Important note</h2>
        <p className="page-subtitle">
          EmotiSpeak Coach is a practice tool, not a diagnostic test or a replacement for professional speech-language
          therapy. It does <strong>not</strong> diagnose speech or language disorders and should not be used to make medical or
          educational decisions. Always consult a licensed speech-language pathologist or healthcare professional for
          evaluation and treatment.
        </p>
      </div>

      <div className="page-card stack">
        <h2 className="page-title">Overview for Speech-Language Pathologists</h2>
        <p className="page-subtitle">
          EmotiSpeak Coach is an AI-ready home practice platform for articulation therapy. It provides age-adjusted,
          child-friendly interfaces for children aged 4–10, structured practice flows organized by sound and word with
          picture support, and per-utterance accuracy scores, per-session stars and summaries, and cumulative child progress.
        </p>
        <p className="page-subtitle">
          The current version is intended as a <strong>home practice companion</strong>, not a diagnostic tool. It is designed
          to support more consistent and motivating home practice between sessions and objective logs of practice quantity and
          quality, including attempts, accuracy, stars, adherence, latency, and attempt patterns, that can be reviewed
          alongside clinical judgement.
        </p>
        <p className="page-subtitle">
          Future versions will incorporate more advanced speech recognition and engagement modeling. We are currently planning
          a pilot study to explore feasibility, adherence, and preliminary clinical impact.
        </p>
      </div>
    </section>
  )
}
