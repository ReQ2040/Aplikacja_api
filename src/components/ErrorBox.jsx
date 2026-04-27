export function ErrorBox({ message }) {
  return (
    <div className="error-box">
      <strong>Nie udało się załadować danych.</strong>
      <p>{message}</p>
    </div>
  );
}
