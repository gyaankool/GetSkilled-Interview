import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

const supabase = createClient(supabaseUrl, supabaseKey);

const getUserById = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from("user")
      .select("*")
      .eq("id", userId)
      .single();

    if (error) {
      console.error("Error fetching user:", error);
      
      // If user doesn't exist and it's the demo user, create it
      if (userId === "demo-user-123") {
        console.log("Creating demo user...");

        return await createUser({
          id: "demo-user-123",
          email: "demo@example.com",
          allowed_responses_count: 10,
          plan: 'free'
        });
      }
      
      return null;
    }

    return data;
  } catch (error) {
      console.error("Unexpected error fetching user:", error);

    return null;
  }
};

const createUser = async (userData: {
  id: string;
  email: string;
  allowed_responses_count?: number;
  plan?: 'free' | 'pro' | 'free_trial_over';
}) => {
  try {
    const { data, error } = await supabase
      .from("user")
      .insert({
        id: userData.id,
        email: userData.email,
        allowed_responses_count: userData.allowed_responses_count || 10,
        plan: userData.plan || 'free'
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating user:", error);

      return null;
    }

    return data;
  } catch (error) {
    console.error("Unexpected error creating user:", error);

    return null;
  }
};

const updateUser = async (userId: string, updates: {
  allowed_responses_count?: number;
  plan?: 'free' | 'pro' | 'free_trial_over';
}) => {
  try {
    const { data, error } = await supabase
      .from("user")
      .update(updates)
      .eq("id", userId)
      .select()
      .single();

    if (error) {
      console.error("Error updating user:", error);

      return null;
    }

    return data;
  } catch (error) {
    console.error("Unexpected error updating user:", error);

    return null;
  }
};

const getResponseCountByUserId = async (userId: string) => {
  try {
    // First get all interview IDs for this user
    const { data: interviews, error: interviewError } = await supabase
      .from("interview")
      .select("id")
      .eq("user_id", userId);

    if (interviewError) {
      console.error("Error fetching user interviews:", interviewError);

      return 0;
    }

    if (!interviews || interviews.length === 0) {
      return 0;
    }

    const interviewIds = interviews.map(interview => interview.id);

    // Then count responses for those interviews
    const { data, error } = await supabase
      .from("response")
      .select("id", { count: "exact" })
      .in("interview_id", interviewIds);

    if (error) {
      console.error("Error fetching response count:", error);

      return 0;
    }

    return data?.length || 0;
  } catch (error) {
    console.error("Unexpected error fetching response count:", error);

    return 0;
  }
};

export const UserService = {
  getUserById,
  createUser,
  updateUser,
  getResponseCountByUserId,
};
