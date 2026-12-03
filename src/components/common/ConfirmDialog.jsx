
import { AlertTriangle, X } from "lucide-react";

function ConfirmDialog({
    show,
    title = "Are you sure?",
    message = "Please confirm this action.",
    confirmText = "Confirm",
    cancelText = "Cancel",
    onConfirm,
    onCancel,
    variant = "danger",
    loading = false
}) {

    if (!show) return null;

    const isDanger = variant === "danger";

    return (
        <div
            className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
            style={{
                background: "rgba(15, 23, 42, 0.65)",
                zIndex: 2000,
                backdropFilter: "blur(3px)"
            }}
            onClick={loading ? undefined : onCancel}
        >
            <div
                className="card border-0 shadow-lg"
                style={{
                    width: "100%",
                    maxWidth: "420px",
                    background: "var(--card-bg)",
                    borderRadius: "18px"
                }}
                onClick={event => event.stopPropagation()}
            >
                <div className="card-body p-4">

                    {/* CLOSE BUTTON */}
                    <div className="d-flex justify-content-end">
                        <button
                            type="button"
                            className="btn btn-sm btn-light rounded-circle"
                            onClick={onCancel}
                            disabled={loading}
                            aria-label="Close dialog"
                        >
                            <X size={18} />
                        </button>
                    </div>

                    {/* ICON */}
                    <div className="text-center mb-3">
                        <div
                            className="rounded-circle d-inline-flex align-items-center justify-content-center"
                            style={{
                                width: "65px",
                                height: "65px",
                                background: isDanger
                                    ? "rgba(220, 38, 38, 0.12)"
                                    : "rgba(37, 99, 235, 0.12)",
                                color: isDanger ? "#dc2626" : "#2563eb"
                            }}
                        >
                            <AlertTriangle size={30} />
                        </div>
                    </div>

                    {/* MESSAGE */}
                    <div className="text-center mb-4">
                        <h5 className="fw-bold mb-2">
                            {title}
                        </h5>

                        <p className="text-muted mb-0">
                            {message}
                        </p>
                    </div>

                    {/* ACTION BUTTONS */}
                    <div className="d-flex gap-2">

                        <button
                            type="button"
                            className="btn btn-outline-secondary flex-grow-1"
                            onClick={onCancel}
                            disabled={loading}
                        >
                            {cancelText}
                        </button>

                        <button
                            type="button"
                            className={`btn flex-grow-1 ${
                                isDanger
                                    ? "btn-danger"
                                    : "btn-primary"
                            }`}
                            onClick={onConfirm}
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <span className="spinner-border spinner-border-sm me-2" />
                                    Processing...
                                </>
                            ) : (
                                confirmText
                            )}
                        </button>

                    </div>

                </div>
            </div>
        </div>
    );
}

export default ConfirmDialog;