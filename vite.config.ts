import { useState } from 'react';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { GraduationCap, LogOut, ClipboardList, Send, DollarSign, User, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';

const StudentDashboard = () => {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [submitTaskId, setSubmitTaskId] = useState<string | null>(null);
  const [submitContent, setSubmitContent] = useState('');

  const { data: tasks = [] } = useQuery({
    queryKey: ['tasks'],
    queryFn: async () => {
      const { data } = await supabase.from('tasks').select('*').eq('status', 'active').order('created_at', { ascending: false });
      return data || [];
    },
  });

  const { data: submissions = [] } = useQuery({
    queryKey: ['submissions', user?.id],
    queryFn: async () => {
      const { data } = await supabase.from('submissions').select('*, tasks(title, reward_amount)').eq('student_id', user!.id).order('submitted_at', { ascending: false });
      return data || [];
    },
    enabled: !!user,
  });

  const { data: rewards = [] } = useQuery({
    queryKey: ['rewards', user?.id],
    queryFn: async () => {
      const { data } = await supabase.from('rewards').select('*').eq('student_id', user!.id).order('awarded_at', { ascending: false });
      return data || [];
    },
    enabled: !!user,
  });

  const totalEarnings = rewards.reduce((sum: number, r: any) => sum + Number(r.amount), 0);

  const submitMutation = useMutation({
    mutationFn: async ({ taskId, content }: { taskId: string; content: string }) => {
      const { error } = await supabase.from('submissions').insert({ task_id: taskId, student_id: user!.id, content });
      if (error) throw error;
    },
    onSuccess: () => {
      toast({ title: 'Task submitted successfully!' });
      queryClient.invalidateQueries({ queryKey: ['submissions'] });
      setSubmitTaskId(null);
      setSubmitContent('');
    },
    onError: (err: any) => {
      toast({ title: 'Submission failed', description: err.message, variant: 'destructive' });
    },
  });

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  const statusColor = (s: string) => {
    if (s === 'approved') return 'bg-success text-success-foreground';
    if (s === 'rejected') return 'bg-destructive text-destructive-foreground';
    return 'bg-warning text-warning-foreground';
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Top nav */}
      <nav className="border-b border-border bg-card sticky top-0 z-50">
        <div className="container mx-auto flex items-center justify-between py-3 px-4">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-7 w-7 text-primary" />
            <span className="font-heading text-lg font-bold text-foreground">TaskEarn</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground hidden sm:block">{profile?.full_name}</span>
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-1" /> Logout
            </Button>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-6 max-w-5xl">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Available Tasks', value: tasks.length, icon: ClipboardList },
            { label: 'Submissions', value: submissions.length, icon: Send },
            { label: 'Approved', value: submissions.filter((s: any) => s.status === 'approved').length, icon: Send },
            { label: 'Total Earnings', value: `₦${totalEarnings.toLocaleString()}`, icon: DollarSign },
          ].map((s, i) => (
            <Card key={i} className="shadow-card">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-accent flex items-center justify-center shrink-0">
                  <s.icon className="h-5 w-5 text-accent-foreground" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                  <p className="text-lg font-heading font-bold text-card-foreground">{s.value}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Tabs defaultValue="tasks" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="tasks">Tasks</TabsTrigger>
            <TabsTrigger value="submissions">Submissions</TabsTrigger>
            <TabsTrigger value="earnings">Earnings</TabsTrigger>
            <TabsTrigger value="profile">Profile</TabsTrigger>
          </TabsList>

          {/* Available Tasks */}
          <TabsContent value="tasks" className="space-y-4">
            {tasks.length === 0 ? (
              <Card><CardContent className="p-8 text-center text-muted-foreground">No tasks available right now.</CardContent></Card>
            ) : (
              tasks.map((task: any) => (
                <Card key={task.id} className="shadow-card">
                  <CardContent className="p-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex-1">
                        <h3 className="font-heading font-semibold text-card-foreground">{task.title}</h3>
                        <p className="text-sm text-muted-foreground mt-1">{task.description}</p>
                        <p className="text-sm font-medium text-primary mt-2">Reward: ₦{Number(task.reward_amount).toLocaleString()}</p>
                      </div>
                      <Dialog open={submitTaskId === task.id} onOpenChange={(open) => { if (!open) setSubmitTaskId(null); }}>
                        <DialogTrigger asChild>
                          <Button size="sm" onClick={() => setSubmitTaskId(task.id)}>Submit Task</Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Submit: {task.title}</DialogTitle>
                          </DialogHeader>
                          <Textarea placeholder="Describe your completed work..." value={submitContent} onChange={e => setSubmitContent(e.target.value)} rows={5} />
                          <Button
                            onClick={() => submitMutation.mutate({ taskId: task.id, content: submitContent })}
                            disabled={!submitContent.trim() || submitMutation.isPending}
                          >
                            {submitMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                            Submit
                          </Button>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          {/* Submissions */}
          <TabsContent value="submissions" className="space-y-4">
            {submissions.length === 0 ? (
              <Card><CardContent className="p-8 text-center text-muted-foreground">No submissions yet.</CardContent></Card>
            ) : (
              submissions.map((sub: any) => (
                <Card key={sub.id} className="shadow-card">
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <h3 className="font-heading font-semibold text-card-foreground">{sub.tasks?.title}</h3>
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{sub.content}</p>
                        {sub.admin_feedback && (
                          <p className="text-sm mt-2 text-foreground"><strong>Feedback:</strong> {sub.admin_feedback}</p>
                        )}
                        <p className="text-xs text-muted-foreground mt-2">
                          Submitted: {new Date(sub.submitted_at).toLocaleDateString()}
                        </p>
                      </div>
                      <Badge className={statusColor(sub.status)}>{sub.status}</Badge>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          {/* Earnings */}
          <TabsContent value="earnings" className="space-y-4">
            <Card className="shadow-card gradient-primary">
              <CardContent className="p-6 text-center text-primary-foreground">
                <p className="text-sm opacity-80">Total Earnings</p>
                <p className="text-3xl font-heading font-bold mt-1">₦{totalEarnings.toLocaleString()}</p>
              </CardContent>
            </Card>
            {rewards.length === 0 ? (
              <Card><CardContent className="p-8 text-center text-muted-foreground">No rewards yet.</CardContent></Card>
            ) : (
              rewards.map((r: any) => (
                <Card key={r.id} className="shadow-card">
                  <CardContent className="p-5 flex items-center justify-between">
                    <div>
                      <p className="font-medium text-card-foreground">{r.description || 'Task Reward'}</p>
                      <p className="text-xs text-muted-foreground">{new Date(r.awarded_at).toLocaleDateString()}</p>
                    </div>
                    <span className="font-heading font-bold text-primary">+₦{Number(r.amount).toLocaleString()}</span>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          {/* Profile */}
          <TabsContent value="profile">
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="font-heading flex items-center gap-2"><User className="h-5 w-5" /> My Profile</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { label: 'Full Name', value: profile?.full_name },
                  { label: 'Email', value: profile?.email },
                  { label: 'Matric Number', value: profile?.matric_number },
                  { label: 'Department', value: profile?.department },
                ].map((f, i) => (
                  <div key={i}>
                    <p className="text-xs text-muted-foreground">{f.label}</p>
                    <p className="font-medium text-card-foreground">{f.value || '—'}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default StudentDashboard;
