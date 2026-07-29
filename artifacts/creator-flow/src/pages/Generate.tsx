import React, { useState } from "react";
import { z } from "zod";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { 
  useGenerateContent, 
  useGetContentHistory,
  getGetContentHistoryQueryKey,
  getGetContentStatsQueryKey,
  type ContentGeneration
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Sparkles, Youtube, Instagram, Linkedin, Twitter, Copy, Check, Loader2, ArrowRight } from "lucide-react";

const PLATFORMS = [
  { id: "youtube", label: "YouTube", icon: Youtube, color: "hover:bg-red-500/20 hover:text-red-500 hover:border-red-500/50" },
  { id: "instagram", label: "Instagram", icon: Instagram, color: "hover:bg-pink-500/20 hover:text-pink-500 hover:border-pink-500/50" },
  { id: "linkedin", label: "LinkedIn", icon: Linkedin, color: "hover:bg-blue-500/20 hover:text-blue-500 hover:border-blue-500/50" },
  { id: "x", label: "X (Twitter)", icon: Twitter, color: "hover:bg-sky-500/20 hover:text-sky-500 hover:border-sky-500/50" },
] as const;

const generateSchema = z.object({
  topic: z.string().min(3, "Topic must be at least 3 characters"),
  platforms: z.array(z.enum(["youtube", "instagram", "linkedin", "x"])).min(1, "Select at least one platform"),
  tone: z.string().optional(),
});

type GenerateFormValues = z.infer<typeof generateSchema>;

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast({ title: "Copied to clipboard!" });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Button variant="ghost" size="sm" onClick={handleCopy} className="h-8 gap-2">
      {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
      {copied ? "Copied" : "Copy"}
    </Button>
  );
}

export function Generate() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [result, setResult] = useState<ContentGeneration | null>(null);

  const { data: history } = useGetContentHistory({ page: 1, limit: 5 });

  const form = useForm<GenerateFormValues>({
    resolver: zodResolver(generateSchema),
    defaultValues: {
      topic: "",
      platforms: ["x"],
      tone: "Professional yet approachable"
    }
  });

  const generateMutation = useGenerateContent({
    mutation: {
      onSuccess: (data) => {
        setResult(data);
        queryClient.invalidateQueries({ queryKey: getGetContentHistoryQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetContentStatsQueryKey() });
        toast({
          title: "Content generated!",
          description: "Your AI content is ready to review.",
        });
      },
      onError: (error) => {
        toast({
          title: "Generation failed",
          description: (error as any)?.error || "An unexpected error occurred.",
          variant: "destructive"
        });
      }
    }
  });

  const onSubmit = (values: GenerateFormValues) => {
    generateMutation.mutate({ data: values });
  };

  return (
    <AppLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Generate Content</h1>
        <p className="text-muted-foreground mt-1">Transform one idea into platform-specific posts.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Form */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="border-white/5 bg-card/50">
            <CardContent className="p-6">
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                
                {/* Topic */}
                <div className="space-y-2">
                  <Label htmlFor="topic">What's the topic?</Label>
                  <Textarea 
                    id="topic" 
                    placeholder="e.g. 5 lessons from failing my first startup..."
                    className="min-h-[120px] resize-none"
                    {...form.register("topic")}
                  />
                  {form.formState.errors.topic && (
                    <p className="text-sm text-destructive">{form.formState.errors.topic.message}</p>
                  )}
                </div>

                {/* Platforms */}
                <div className="space-y-3">
                  <Label>Target Platforms</Label>
                  <Controller
                    control={form.control}
                    name="platforms"
                    render={({ field }) => (
                      <div className="grid grid-cols-2 gap-3">
                        {PLATFORMS.map((platform) => {
                          const isSelected = field.value.includes(platform.id);
                          return (
                            <div
                              key={platform.id}
                              onClick={() => {
                                const newValue = isSelected 
                                  ? field.value.filter(p => p !== platform.id)
                                  : [...field.value, platform.id];
                                field.onChange(newValue);
                              }}
                              className={`flex flex-col items-center gap-2 p-4 rounded-xl cursor-pointer border-2 transition-all duration-200 ${
                                isSelected 
                                  ? "border-primary bg-primary/10 text-foreground" 
                                  : `border-transparent bg-muted/50 text-muted-foreground ${platform.color}`
                              }`}
                            >
                              <platform.icon className={`w-6 h-6 ${isSelected ? "text-primary" : ""}`} />
                              <span className="text-sm font-medium">{platform.label}</span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  />
                  {form.formState.errors.platforms && (
                    <p className="text-sm text-destructive">{form.formState.errors.platforms.message}</p>
                  )}
                </div>

                {/* Tone */}
                <div className="space-y-2">
                  <Label htmlFor="tone">Tone of voice (Optional)</Label>
                  <Input 
                    id="tone" 
                    placeholder="e.g. Punchy, professional, provocative..."
                    {...form.register("tone")}
                  />
                </div>

                <Button 
                  type="submit" 
                  className="w-full h-12 text-base font-semibold rounded-xl shadow-[0_0_20px_rgba(139,92,246,0.2)] hover:shadow-[0_0_30px_rgba(139,92,246,0.4)] transition-all"
                  disabled={generateMutation.isPending}
                >
                  {generateMutation.isPending ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Generating Magic...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5 mr-2" />
                      Generate Content
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Recent History Sidebar Widget */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Recent Runs</h3>
            <div className="space-y-3">
              {history?.items?.slice(0, 3).map((item) => (
                <div key={item.id} className="p-3 rounded-lg border border-white/5 bg-card/30 text-sm">
                  <p className="font-medium truncate mb-2">{item.topic}</p>
                  <div className="flex gap-2">
                    {item.platforms.map(p => (
                      <span key={p} className="text-[10px] uppercase tracking-wider bg-primary/20 text-primary px-1.5 py-0.5 rounded">
                        {p}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Results */}
        <div className="lg:col-span-2 space-y-6">
          {!result && !generateMutation.isPending && (
            <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-center p-8 rounded-2xl border border-dashed border-white/10 bg-card/10">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
                <Sparkles className="w-8 h-8 text-primary opacity-50" />
              </div>
              <h3 className="text-xl font-bold mb-2 text-muted-foreground">Ready to create</h3>
              <p className="text-sm text-muted-foreground max-w-sm">
                Fill out the form on the left and hit generate. Your tailored content for each platform will appear here.
              </p>
            </div>
          )}

          {generateMutation.isPending && (
            <div className="space-y-6">
              {[1, 2].map((i) => (
                <Card key={i} className="border-white/5 bg-card/50 overflow-hidden">
                  <CardHeader className="border-b border-border/50 bg-muted/20 pb-4">
                    <div className="h-6 w-32 bg-primary/10 animate-pulse rounded" />
                  </CardHeader>
                  <CardContent className="p-6 space-y-4">
                    <div className="h-4 w-full bg-white/5 animate-pulse rounded" />
                    <div className="h-4 w-[90%] bg-white/5 animate-pulse rounded" />
                    <div className="h-4 w-[95%] bg-white/5 animate-pulse rounded" />
                    <div className="h-4 w-[80%] bg-white/5 animate-pulse rounded" />
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {result && !generateMutation.isPending && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              {/* YouTube Script */}
              {result.sections.youtubeScript && (
                <Card className="border-white/5 bg-card/50">
                  <CardHeader className="border-b border-border/50 bg-muted/20 flex flex-row items-center justify-between py-3">
                    <div className="flex items-center gap-2">
                      <Youtube className="w-5 h-5 text-red-500" />
                      <CardTitle className="text-base font-semibold">YouTube Script</CardTitle>
                    </div>
                    <CopyButton text={result.sections.youtubeScript} />
                  </CardHeader>
                  <CardContent className="p-6">
                    {result.sections.videoHook && (
                      <div className="mb-6 p-4 rounded-lg bg-primary/5 border border-primary/10">
                        <span className="text-xs font-bold text-primary uppercase tracking-wider block mb-2">Video Hook</span>
                        <p className="text-sm leading-relaxed">{result.sections.videoHook}</p>
                      </div>
                    )}
                    <div className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground font-mono">
                      {result.sections.youtubeScript}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Instagram Caption */}
              {result.sections.instagramCaption && (
                <Card className="border-white/5 bg-card/50">
                  <CardHeader className="border-b border-border/50 bg-muted/20 flex flex-row items-center justify-between py-3">
                    <div className="flex items-center gap-2">
                      <Instagram className="w-5 h-5 text-pink-500" />
                      <CardTitle className="text-base font-semibold">Instagram Caption</CardTitle>
                    </div>
                    <CopyButton text={result.sections.instagramCaption} />
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                      {result.sections.instagramCaption}
                    </div>
                    {result.sections.hashtags && (
                      <div className="mt-4 text-primary text-sm font-medium">
                        {result.sections.hashtags}
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* LinkedIn Post */}
              {result.sections.linkedinPost && (
                <Card className="border-white/5 bg-card/50">
                  <CardHeader className="border-b border-border/50 bg-muted/20 flex flex-row items-center justify-between py-3">
                    <div className="flex items-center gap-2">
                      <Linkedin className="w-5 h-5 text-blue-500" />
                      <CardTitle className="text-base font-semibold">LinkedIn Post</CardTitle>
                    </div>
                    <CopyButton text={result.sections.linkedinPost} />
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                      {result.sections.linkedinPost}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* X Post */}
              {result.sections.xPost && (
                <Card className="border-white/5 bg-card/50">
                  <CardHeader className="border-b border-border/50 bg-muted/20 flex flex-row items-center justify-between py-3">
                    <div className="flex items-center gap-2">
                      <Twitter className="w-5 h-5 text-sky-500" />
                      <CardTitle className="text-base font-semibold">X Post</CardTitle>
                    </div>
                    <CopyButton text={result.sections.xPost} />
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                      {result.sections.xPost}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
