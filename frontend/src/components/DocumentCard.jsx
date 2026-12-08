
import React from "react";
import { formatFileSize } from "../utils/formatFileSize";
import {
  FileText,
  Download,
  Share2,
  History,
  MessageSquare,
  Trash2,
  Edit3,
  Star,
  Eye,
  Calendar,
  User,
  HardDrive,
  Copy,
  SendHorizontal,
  CheckCircle,
  XCircle,
  FileCheck
} from "./icons";

function formatBytes(bytes) {
  return formatFileSize(bytes);
}

function formatDate(dateStr) {
  if (!dateStr) return "Date unavailable";

  const date = new Date(dateStr);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function DocumentCard({
  doc,
  currentUser,
  onView,
  onEdit,
  onDelete,
  onShare,
  onVersions,
  onToggleFavorite,
  onDownload,
  onCopyName,
  onSubmitApproval,
  onReviewApproval
}) {
  const isOwner = currentUser?.id === doc.user_id;
  const isAdmin = currentUser?.role === "ADMIN";
  const isManager = currentUser?.role === "MANAGER";
  const canReview = isAdmin || isManager;
  const canManage = isOwner || isAdmin;
  const permission = doc.access_permission || doc.permission || (canManage ? "OWNER" : "VIEW");
  const canEdit = canManage || permission === "EDIT";
  const canDownload = canManage || permission === "DOWNLOAD" || permission === "EDIT";

  const approvalStatus = doc.approval_status || "DRAFT";

  const getApprovalBadge = () => {
    switch (approvalStatus) {
      case "APPROVED":
        return <span className="doc-approval-badge badge-approved" title="Approved">Approved</span>;
      case "PENDING":
        return <span className="doc-approval-badge badge-pending" title="Pending Manager/Admin Review">Pending Approval</span>;
      case "REJECTED":
        return <span className="doc-approval-badge badge-rejected" title="Rejected - Click for details">Rejected</span>;
      default:
        return <span className="doc-approval-badge badge-draft" title="Draft - Not submitted">Draft</span>;
    }
  };

  return (
    <div className={`document-card ${approvalStatus === "PENDING" ? "doc-card-pending" : ""}`}>
      <div className="doc-card-header">
        <div className="doc-type-icon">
          <FileText size={22} color="#2563eb" />
        </div>

        <div className="doc-badges">
          <span className="doc-category-badge">{doc.category || "General"}</span>
          <span className="doc-version-badge">v{doc.version || 1}</span>
          {getApprovalBadge()}
        </div>

        <button
          type="button"
          className={`btn-favorite ${doc.is_favorite ? "is-favorite" : ""}`}
          onClick={() => onToggleFavorite(doc.id)}
          title={doc.is_favorite ? "Remove from favorites" : "Add to favorites"}
          aria-label={doc.is_favorite ? "Remove from favorites" : "Add to favorites"}
          aria-pressed={Boolean(doc.is_favorite)}
        >
          <Star
            size={18}
            fill={doc.is_favorite ? "#f59e0b" : "none"}
            color={doc.is_favorite ? "#f59e0b" : "#94a3b8"}
          />
        </button>
      </div>

      <div className="doc-card-body" tabIndex={0} aria-label={`Open ${doc.title}`} onKeyDown={(event) => {
        if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          onView(doc);
        }
      }} onClick={() => onView(doc)}>
        <h4 className="doc-title" title={doc.title}>
          <span className="doc-title-text">{doc.title}</span>

          <button
            type="button"
            className="btn-icon doc-title-copy"
            title="Copy document name"
            aria-label="Copy document name"
            onClick={(event) => {
              event.stopPropagation();
              onCopyName(doc);
            }}
          >
            <Copy size={14} />
          </button>
        </h4>

        {doc.description && (
          <p className="doc-description">{doc.description}</p>
        )}

        {approvalStatus === "REJECTED" && (
          <div className="doc-rejection-banner">
            <span style={{ fontWeight: 600 }}>Revision Required:</span>{" "}
            Document was rejected. Click to view reason & re-submit.
          </div>
        )}

        {doc.tags && doc.tags.length > 0 && (
          <div className="doc-tags-list">
            {doc.tags.map((tag, index) => (
              <span key={index} className="doc-tag">
                #{tag}
              </span>
            ))}
          </div>
        )}

        <div className="doc-meta-info">
          <div className="meta-item" title="File Size">
            <HardDrive size={14} />
            <span>Size: {formatBytes(doc.file_size)}</span>
          </div>

          <div className="meta-item" title="Created Date">
            <Calendar size={14} />
            <span>Created: {formatDate(doc.created_at)}</span>
          </div>

          <div className="meta-item" title="Updated Date">
            <Calendar size={14} />
            <span>Updated: {formatDate(doc.updated_at || doc.created_at)}</span>
          </div>

          {doc.owner_name && (
            <div className="meta-item" title="Owner">
              <User size={14} />
              <span>Owner: {isOwner ? "You" : doc.owner_name}</span>
            </div>
          )}
        </div>

        <div className="doc-card-footer">
          <div className="doc-actions-left">
            <button
              type="button"
              className="btn-icon"
              onClick={() => onView(doc)}
              title="View Details, Approval & Comments"
              aria-label="View document details, approval and comments"
            >
              <Eye size={16} />
            </button>

            {canDownload && (
              <button
                type="button"
                className="btn-icon"
                onClick={() => onDownload(doc)}
                title="Download Document"
                aria-label="Download document"
              >
                <Download size={16} />
              </button>
            )}

            <button
              type="button"
              className="btn-icon"
              onClick={() => onVersions(doc)}
              title="Version History"
              aria-label="View document version history"
            >
              <History size={16} />
            </button>

            {canManage && (
              <button
                type="button"
                className="btn-icon"
                onClick={() => onShare(doc)}
                title="Share & Permissions"
                aria-label="Share document and manage permissions"
              >
                <Share2 size={16} />
              </button>
            )}
          </div>

          <div className="doc-actions-right">
            {(isOwner || isAdmin) &&
              (approvalStatus === "DRAFT" || approvalStatus === "REJECTED") &&
              onSubmitApproval && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm btn-submit-approval"
                  onClick={() => onSubmitApproval(doc)}
                  title="Submit this document for approval"
                >
                  <SendHorizontal size={14} />
                  <span>Submit</span>
                </button>
              )}

            {canReview && approvalStatus === "PENDING" && onReviewApproval && (
              <button
                type="button"
                className="btn btn-primary btn-sm btn-review-approval"
                onClick={() => onReviewApproval(doc)}
                title="Review approval request"
              >
                <FileCheck size={14} />
                <span>Review</span>
              </button>
            )}

            {canEdit && (
              <button
                type="button"
                className="btn-icon"
                onClick={() => onEdit(doc)}
                title="Edit Metadata"
                aria-label="Edit document metadata"
              >
                <Edit3 size={16} />
              </button>
            )}

            {canManage && (
              <button
                type="button"
                className="btn-icon btn-icon-danger"
                onClick={() => onDelete(doc)}
                title="Delete Document"
                aria-label="Delete document"
              >
                <Trash2 size={16} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
