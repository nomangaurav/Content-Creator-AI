import React, { useState } from "react";
import { Link } from "wouter";
import { 
  useGetContentStats, 
  useGetContentHistory, 
  useDeleteContentHistoryItem,
  getGetContentHistoryQueryKey,
  getGetContentStatsQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2, Plus, TrendingUp, History, Activity, CalendarDays, ExternalLink } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

export function Dashboard() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);

  const { data: stats, isLoading: statsLoading } = useGetContentStats();
  
  const { data: historyData, isLoading: historyLoading } = useGetContentHistory({
    page,
    limit: 10
  });

  const deleteMutation = useDeleteContentHistoryItem({
    mutation: {
      onSuccess: () => {
        toast({
          title: "Item deleted",
          description: "Content history item has been removed.",
        });
        queryClient.invalidateQueries({ queryKey: getGetContentHistoryQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetContentStatsQueryKey() });
      },
      onError: () => {
        toast({
          title: "Error",
          description: "Failed to delete item.",
          variant: "destructive"
        });
      }
    }
  });

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this generated content?")) {
      deleteMutation.mutate({ id });
    }
  };

  const topPlatform = stats?.platformBreakdown?.reduce((prev, current) => {
    return (prev.count > current.count) ? prev : current;
  }, { platform: 'None', count: 0 });

  return (
    <AppLayout>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Overview of your content generation</p>
        </div>
        <Button asChild className="gap-2">
          <Link href="/generate">
            <Plus className="w-4 h-4" />
            New Content
          </Link>
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <Card className="bg-card border-white/5">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Generations</CardTitle>
            <Activity className="w-4 h-4 text-primary" />
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <div className="text-3xl font-bold">{stats?.totalGenerations || 0}</div>
            )}
          </CardContent>
        </Card>
        <Card className="bg-card border-white/5">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">This Week</CardTitle>
            <CalendarDays className="w-4 h-4 text-primary" />
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <div className="text-3xl font-bold">{stats?.generationsThisWeek || 0}</div>
            )}
          </CardContent>
        </Card>
        <Card className="bg-card border-white/5">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Top Platform</CardTitle>
            <TrendingUp className="w-4 h-4 text-primary" />
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <div className="text-3xl font-bold capitalize">{topPlatform?.platform || 'N/A'}</div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* History Section */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-4">
          <History className="w-5 h-5 text-primary" />
          <h2 className="text-xl font-bold">Recent Content</h2>
        </div>

        <Card className="border-white/5 bg-card/50">
          <div className="divide-y divide-border">
            {historyLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="p-6 flex items-center justify-between">
                  <div className="space-y-3 w-full">
                    <Skeleton className="h-5 w-1/3" />
                    <Skeleton className="h-4 w-1/4" />
                  </div>
                </div>
              ))
            ) : historyData?.items?.length === 0 ? (
              <div className="p-12 text-center text-muted-foreground">
                <p>No content generated yet.</p>
                <Button variant="link" asChild className="mt-2 text-primary">
                  <Link href="/generate">Create your first piece of content</Link>
                </Button>
              </div>
            ) : (
              historyData?.items?.map((item) => (
                <div key={item.id} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-muted/30 transition-colors">
                  <div>
                    <h3 className="font-semibold text-lg mb-2">{item.topic}</h3>
                    <div className="flex flex-wrap items-center gap-3 text-sm">
                      <span className="text-muted-foreground">
                        {format(new Date(item.createdAt), "MMM d, yyyy")}
                      </span>
                      <div className="flex items-center gap-2">
                        {item.platforms.map(p => (
                          <span key={p} className="px-2 py-0.5 rounded text-xs font-medium bg-primary/10 text-primary capitalize">
                            {p}
                          </span>
                        ))}
                      </div>
                      {item.tone && (
                        <span className="text-muted-foreground">Tone: {item.tone}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 self-end md:self-auto">
                    <Button variant="ghost" size="sm" asChild className="text-muted-foreground">
                      {/* In a real app, this might link to a detail page, but for now we just show it in the list or we could build a dialog */}
                      <span className="cursor-not-allowed opacity-50"><ExternalLink className="w-4 h-4 mr-2" /> View</span>
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="text-destructive hover:text-destructive hover:bg-destructive/10"
                      onClick={() => handleDelete(item.id)}
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </AppLayout>
  );
}
