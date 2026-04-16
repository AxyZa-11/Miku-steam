export function ErrorCard({ message }: { message: string }) {
  return (
    <div className="miku-panel border-2 border-rose-300 bg-rose-50/70">
      <p className="text-lg font-bold text-rose-700">加载失败</p>
      <p className="mt-2 text-rose-600">{message}</p>
    </div>
  )
}
