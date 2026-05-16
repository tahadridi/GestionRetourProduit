-- Migration: Update audit_log action CHECK constraint to include new action types
-- Run this against your retours_db database

-- Drop the old constraint on audit_log table
-- Note: Hibernate may have created the table as "audit_log" (singular)
-- Try both names

-- For "audit_log" table (Hibernate-generated)
DO $$
BEGIN
    -- Drop existing check constraint if it exists
    IF EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE table_name = 'audit_log' 
        AND constraint_type = 'CHECK'
        AND constraint_name LIKE '%action%'
    ) THEN
        ALTER TABLE audit_log DROP CONSTRAINT IF EXISTS audit_log_action_check;
    END IF;
END $$;

-- Add new constraint with all action values
ALTER TABLE audit_log 
    ADD CONSTRAINT audit_log_action_check 
    CHECK (action IN (
        'CREATE', 'UPDATE', 'DELETE',
        'SIGN_IN', 'SIGN_OUT',
        'LOGIN', 'LOGOUT',
        'RETURN_CREATED', 'RETURN_APPROVED', 'RETURN_REJECTED',
        'RETURN_EN_COURS', 'RETURN_STATUS_CHANGED'
    ));

-- Also update return_histories table if it has the same constraint
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE table_name = 'return_histories' 
        AND constraint_type = 'CHECK'
        AND constraint_name LIKE '%action%'
    ) THEN
        ALTER TABLE return_histories DROP CONSTRAINT IF EXISTS return_histories_action_check;
        ALTER TABLE return_histories 
            ADD CONSTRAINT return_histories_action_check 
            CHECK (action IN (
                'CREATE', 'UPDATE', 'DELETE',
                'SIGN_IN', 'SIGN_OUT',
                'LOGIN', 'LOGOUT',
                'RETURN_CREATED', 'RETURN_APPROVED', 'RETURN_REJECTED',
                'RETURN_EN_COURS', 'RETURN_STATUS_CHANGED'
            ));
    END IF;
END $$;

-- Verify
SELECT constraint_name, check_clause 
FROM information_schema.check_constraints 
WHERE constraint_name LIKE '%audit%' OR constraint_name LIKE '%action%';
