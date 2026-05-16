package retours_backend.enumeration;

public enum AuditAction {
    // Auth
    LOGIN,
    LOGOUT,
    // CRUD
    CREATE,
    UPDATE,
    DELETE,
    // Return status changes
    RETURN_CREATED,
    RETURN_APPROVED,
    RETURN_REJECTED,
    RETURN_EN_COURS,
    RETURN_STATUS_CHANGED,
    // Legacy
    SIGN_IN,
    SIGN_OUT
}
