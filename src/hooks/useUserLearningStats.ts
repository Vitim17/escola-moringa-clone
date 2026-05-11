import { useQuery } from "@tanstack/react-query";
import {
  fetchUserLearningStats,
  learningQueryKeys,
  type UserLearningStats,
} from "@/services/learningProgress";

export function useUserLearningStats(userId?: string | null) {
  return useQuery<UserLearningStats>({
    queryKey: learningQueryKeys.userStats(userId ?? "anonymous"),
    queryFn: () => fetchUserLearningStats(userId!),
    enabled: Boolean(userId),
    staleTime: 20_000,
  });
}
