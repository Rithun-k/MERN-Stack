
import React, { useState } from "react";
import {
  Users,
  Plus,
  X,
  Search,
  UserPlus,
  Trash2
} from "lucide-react";

import GroupCard from "../components/GroupCard";

function Groups({
  groups = [],
  expenses = [],
  groupsLoading = false,
  myName = "User",
  onCreateGroup,
  onViewGroup,
  onDeleteGroup,
  onNotify
}) {
  const [showForm, setShowForm] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [description, setDescription] = useState("");
  const [members, setMembers] = useState("");
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // CREATE GROUP
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!groupName.trim()) {
      onNotify?.(
        "error",
        "Please enter a group name before creating a group.",
        "Group Name Required"
      );
      return;
    }

    const memberList = members
      .split(",")
      .map((name) => name.trim())
      .filter(Boolean);

    const uniqueMembers = [
      ...new Set(memberList)
    ].filter(
      (name) => name.toLowerCase() !== myName.toLowerCase()
    );

    const newGroup = {
      name: groupName.trim(),
      description: description.trim(),
      memberNames: [myName, ...uniqueMembers]
    };

    setIsCreating(true);

    try {
      const success = await onCreateGroup(newGroup);

      if (success) {
        setGroupName("");
        setDescription("");
        setMembers("");
        setShowForm(false);
      }
    } finally {
      setIsCreating(false);
    }
  };

  // DELETE GROUP
  const handleDeleteGroup = async () => {
    if (!deleteTarget || isDeleting) return;

    setIsDeleting(true);

    try {
      const success = await onDeleteGroup?.(deleteTarget.id);

      if (success) {
        setDeleteTarget(null);
      }
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredGroups = groups.filter((group) =>
    group.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="groups-page">
      <div className="dashboard-heading">
        <div>
          <h1>My Groups</h1>
          <p>Create groups and manage shared expenses with friends.</p>
        </div>

        <button
          className="primary-btn"
          onClick={() => setShowForm(!showForm)}
          disabled={isCreating}
        >
          <Plus size={17} />
          Create Group
        </button>
      </div>

      {showForm && (
        <div className="panel create-group-panel">
          <div className="panel-heading">
            <div>
              <h2>Create a New Group</h2>
              <p className="form-description">
                Start sharing expenses with your group members.
              </p>
            </div>

            <button
              className="close-form-btn"
              onClick={() => setShowForm(false)}
              disabled={isCreating}
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <label>Group Name</label>
            <input
              type="text"
              placeholder="Example: College Friends"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              required
            />

            <label>Description</label>
            <input
              type="text"
              placeholder="What is this group for?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            <label>Member Names</label>
            <input
              type="text"
              placeholder="Arun, Karthik, Praveen"
              value={members}
              onChange={(e) => setMembers(e.target.value)}
            />

            <small className="input-help">
              Enter member names separated by commas. You are
              automatically included as the group creator.
            </small>

            <button
              type="submit"
              className="primary-btn"
              disabled={isCreating}
            >
              <UserPlus size={17} />
              {isCreating ? "Creating..." : "Create Group"}
            </button>
          </form>
        </div>
      )}

      <div className="groups-toolbar">
        <div>
          <h2>All Groups</h2>
          <span>{groups.length} groups created</span>
        </div>

        <div className="group-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search groups..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {groupsLoading ? (
        <div className="groups-empty">
          <Users size={40} />
          <h3>Loading groups...</h3>
          <p>Please wait while we fetch your groups.</p>
        </div>
      ) : filteredGroups.length > 0 ? (
        <div className="groups-list-grid">
          {filteredGroups.map((group) => (
            <GroupCard
              key={group.id}
              group={group}
              expenses={expenses}
              onViewGroup={onViewGroup}
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      ) : (
        <div className="groups-empty">
          <Users size={40} />
          <h3>No groups found</h3>
          <p>Create a new group or try another search.</p>
        </div>
      )}

      {deleteTarget && (
        <div
          className="delete-modal-overlay"
          onClick={(e) => {
            if (
              e.target === e.currentTarget &&
              !isDeleting
            ) {
              setDeleteTarget(null);
            }
          }}
        >
          <div
            className="delete-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-group-title"
          >
            <div className="delete-modal-icon">
              <Trash2 size={27} />
            </div>

            <h2 id="delete-group-title">Delete Group?</h2>

            <p>
              Are you sure you want to delete
              <strong> "{deleteTarget.name}" </strong>?
              This action cannot be undone.
            </p>

            <div className="delete-modal-actions">
              <button
                className="delete-cancel-btn"
                onClick={() => setDeleteTarget(null)}
                disabled={isDeleting}
              >
                Cancel
              </button>

              <button
                className="delete-confirm-btn"
                onClick={handleDeleteGroup}
                disabled={isDeleting}
              >
                <Trash2 size={16} />
                {isDeleting ? "Deleting..." : "Delete Group"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Groups;
