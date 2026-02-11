-- Hushh Chat Schema for Supabase
-- Run this SQL in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============ CONVERSATIONS TABLE ============
CREATE TABLE IF NOT EXISTS conversations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id TEXT NOT NULL,
    title TEXT DEFAULT 'New Chat',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_conversations_user_id ON conversations(user_id);
CREATE INDEX IF NOT EXISTS idx_conversations_updated_at ON conversations(updated_at DESC);

-- ============ MESSAGES TABLE ============
CREATE TABLE IF NOT EXISTS messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
    content TEXT NOT NULL,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at);

-- ============ AUTO-UPDATE TRIGGER ============
-- Automatically update conversation.updated_at when a message is inserted

CREATE OR REPLACE FUNCTION update_conversation_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE conversations 
    SET updated_at = NOW() 
    WHERE id = NEW.conversation_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop trigger if exists (to allow re-running)
DROP TRIGGER IF EXISTS message_inserted ON messages;

-- Create trigger
CREATE TRIGGER message_inserted
AFTER INSERT ON messages
FOR EACH ROW EXECUTE FUNCTION update_conversation_timestamp();

-- ============ ROW LEVEL SECURITY (Optional) ============
-- Uncomment if you want to enable RLS

-- ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- CREATE POLICY "Users can view their own conversations"
--     ON conversations FOR SELECT
--     USING (user_id = current_setting('request.jwt.claims')::json->>'sub');

-- CREATE POLICY "Users can insert their own conversations"
--     ON conversations FOR INSERT
--     WITH CHECK (user_id = current_setting('request.jwt.claims')::json->>'sub');

-- CREATE POLICY "Users can view messages in their conversations"
--     ON messages FOR SELECT
--     USING (
--         conversation_id IN (
--             SELECT id FROM conversations 
--             WHERE user_id = current_setting('request.jwt.claims')::json->>'sub'
--         )
--     );

-- ============ VERIFY ============
-- Run these to verify the tables were created:
-- SELECT * FROM conversations LIMIT 5;
-- SELECT * FROM messages LIMIT 5;
