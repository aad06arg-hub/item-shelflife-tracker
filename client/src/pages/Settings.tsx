import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Moon, Bell, ShieldCheck, Mail } from "lucide-react";

export default function Settings() {
  return (
    <div className="space-y-6 max-w-2xl animate-enter">
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your application preferences.</p>
      </div>

      <Card className="glass-panel border-none shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-primary" />
            Notifications
          </CardTitle>
          <CardDescription>Configure how you want to be alerted about expiring items.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-base">Email Notifications</Label>
              <p className="text-sm text-muted-foreground">Receive daily summaries of expiring items.</p>
            </div>
            <Switch defaultChecked />
          </div>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-base">Browser Alerts</Label>
              <p className="text-sm text-muted-foreground">Show push notifications on desktop.</p>
            </div>
            <Switch />
          </div>
        </CardContent>
      </Card>

      <Card className="glass-panel border-none shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Moon className="w-5 h-5 text-primary" />
            Appearance
          </CardTitle>
          <CardDescription>Customize the look and feel of the application.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-base">Dark Mode</Label>
              <p className="text-sm text-muted-foreground">Toggle dark theme for the interface.</p>
            </div>
            <Switch />
          </div>
        </CardContent>
      </Card>

      <div className="pt-4 flex gap-4">
        <Button className="shadow-lg shadow-primary/25">Save Changes</Button>
        <Button variant="outline">Cancel</Button>
      </div>
    </div>
  );
}
