"use client";

export default function ConfirmDialog({
  title,
  message,
  confirmText = "确认",
  onConfirm,
  onCancel,
}: {
  title: string;
  message: string;
  confirmText?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-sm">
        <h2 className="text-lg font-bold mb-2">{title}</h2>
        <p className="text-gray-600 mb-4">{message}</p>
        <div className="flex gap-3">
          <button
            onClick={onConfirm}
            className="flex-1 bg-red-600 text-white rounded-lg py-2 min-h-[44px] font-medium"
          >
            {confirmText}
          </button>
          <button
            onClick={onCancel}
            className="flex-1 border border-gray-300 rounded-lg py-2 min-h-[44px] font-medium"
          >
            取消
          </button>
        </div>
      </div>
    </div>
  );
}
