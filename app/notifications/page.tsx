"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Bell, ArrowLeft } from "lucide-react"
import Link from "next/link"

interface Notification {
  _id?: string;
  type: string;
  message: string;
  status?: string;
  priority?: string;
  location?: {
    name: string;
    distance: string;
  };
  timestamp: Date | string;
  read?: boolean;
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => {
    const fetchNotifications = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
        return;
      }

      try {
        const response = await fetch("/api/notifications", {
          headers: {
            "Authorization": `Bearer ${token}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          setNotifications(data.notifications || []);
        } else if (response.status === 401) {
          localStorage.removeItem("token");
          router.push("/login");
        } else {
          setError("Failed to load notifications");
        }
      } catch (err) {
        setError("Network error");
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading notifications...</p>
        </div>
      </div>
    );
  }

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <Link href="/dashboard">
          <Button variant="outline" className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
        </Link>
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Notifications ({notifications.length})</CardTitle>
              {unreadCount > 0 && <Badge variant="destructive">{unreadCount} Unread</Badge>}
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {error && <p className="text-destructive text-center">{error}</p>}
            {notifications.length === 0 ? (
              <p className="text-muted-foreground text-center">No notifications yet.</p>
            ) : (
              notifications.map((notif, index) => (
                <div
                  key={notif._id || index}
                  className={`p-4 rounded-lg border ${
                    !notif.read ? 'border-primary bg-primary/5' : 'border-border'
                  } ${notif.priority === 'high' ? 'bg-destructive/5 border-destructive' : ''}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      <Bell className={`w-5 h-5 mt-0.5 flex-shrink-0 ${
                        notif.priority === 'high' ? 'text-destructive' : 'text-primary'
                      }`} />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-foreground truncate">{notif.message}</p>
                        {notif.status && (
                          <Badge variant={notif.status === 'accepted' ? 'default' : notif.status === 'rejected' ? 'destructive' : 'secondary'} className="mt-1">
                            {notif.status.toUpperCase()}
                          </Badge>
                        )}
                        {notif.location && (
                          <p className="text-sm text-muted-foreground mt-1">
                            📍 {notif.location.name} ({notif.location.distance})
                          </p>
                        )}
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(notif.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
