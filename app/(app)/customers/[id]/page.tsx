export default function Page({ params }: { params: { id: string } }) {
  return (
    <div style={{ padding: "2rem", fontFamily: "system-ui, sans-serif" }}>
      <h1>Customer {params.id}</h1>
    </div>
  )
}