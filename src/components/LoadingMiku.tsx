export function LoadingMiku() {
  return (
    <div className="miku-panel text-center animate-fade-in">
      <div className="text-4xl miku-spin inline-block">💿</div>
      <p className="mt-3 text-lg font-semibold text-miku-ink">加载中</p>
      <p className="text-sm text-slate-600">正在获取价格数据</p>
    </div>
  )
}
