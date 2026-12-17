import LoginForm from "./LoginForm";

export default async function Login({ searchParams }: { searchParams: Promise<{ fejl?: string }> }) {
  const { fejl } = await searchParams;
  return (
    <main className="smal">
      <h1>Log ind</h1>
      {fejl === "ingen-adgang" && <p className="fejl">Din bruger har ikke adgang. Kontakt din instruktør.</p>}
      {fejl === "link" && <p className="fejl">Linket er udløbet eller ugyldigt. Bed om et nyt.</p>}
      <p>Skriv din e-mail, så sender vi dig et login-link. Du skal være oprettet af en administrator.</p>
      <LoginForm />
    </main>
  );
}
