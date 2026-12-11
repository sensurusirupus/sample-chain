/** Official Atlassian mark (the three-chevron symbol) plus the wordmark. */
export default function AtlassianLogo() {
  return (
    <span className="atlassian-lockup" role="img" aria-label="Atlassian">
      <svg className="atlassian-lockup__mark" viewBox="0 0 24 24" aria-hidden>
        <path
          fill="currentColor"
          d="M7.12 11.084a.683.683 0 0 0-1.16.126L.075 22.041a.703.703 0 0 0 .63 1.018h8.19a.678.678 0 0 0 .64-.443l1.85-4.66a.703.703 0 0 0-.05-.62zm9.688 6.15a.68.68 0 0 0-.626.443l-1.851 4.66a.703.703 0 0 0 .63 1.018h8.19a.703.703 0 0 0 .63-1.018l-5.885-10.83a.683.683 0 0 0-1.16-.126zM12.014.945a.68.68 0 0 0-.626.443L4.538 17.82a.703.703 0 0 0 .63 1.018h13.664a.703.703 0 0 0 .63-1.018L12.64 1.388a.68.68 0 0 0-.626-.443z"
        />
      </svg>
      <span className="atlassian-lockup__word" aria-hidden>
        Atlassian
      </span>
    </span>
  )
}
