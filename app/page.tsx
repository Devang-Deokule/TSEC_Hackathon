import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Heart, Users, MapPin, Zap, Shield, Activity } from "lucide-react"
import Link from "next/link"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Heart className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold text-foreground">LifeLink</span>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/login">
                <Button variant="ghost">Sign In</Button>
              </Link>
              <Link href="/register">
                <Button>Get Started</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero-gradient py-20">
        <div className="container mx-auto px-4 text-center">
          <Badge className="mb-6 bg-accent text-accent-foreground">AI-Powered Donation Matching</Badge>
          <h1 className="text-5xl font-bold mb-6 text-balance">
            Save Lives Through
            <span className="text-primary"> Smart Donation</span> Matching
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto text-pretty">
            Connect donors with recipients instantly using AI-powered matching, real-time inventory tracking, and
            emergency SOS alerts.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link href="/register">
              <Button size="lg" className="bg-primary hover:bg-primary/90">
                <Heart className="w-5 h-5 mr-2" />
                Start Saving Lives
              </Button>
            </Link>
            <Link href="/emergency">
              <Button size="lg" variant="destructive" className="emergency-pulse">
                <Zap className="w-5 h-5 mr-2" />
                Emergency SOS
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Revolutionary Healthcare Technology</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Advanced AI algorithms and real-time data processing to optimize donation matching and save more lives.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Link href="/ai-matching">
              <Card className="medical-gradient border-border/50 hover:shadow-lg transition-shadow cursor-pointer">
                <CardHeader>
                  <div className="w-12 h-12 bg-primary/20 rounded-lg flex items-center justify-center mb-4">
                    <Activity className="w-6 h-6 text-primary" />
                  </div>
                  <CardTitle>AI Donor Matching</CardTitle>
                  <CardDescription>
                    Advanced algorithms match donors with recipients based on compatibility, location, and urgency.
                  </CardDescription>
                </CardHeader>
              </Card>
            </Link>

            <Link href="/centers">
              <Card className="medical-gradient border-border/50 hover:shadow-lg transition-shadow cursor-pointer">
                <CardHeader>
                  <div className="w-12 h-12 bg-accent/20 rounded-lg flex items-center justify-center mb-4">
                    <MapPin className="w-6 h-6 text-accent" />
                  </div>
                  <CardTitle>Real-Time Tracking</CardTitle>
                  <CardDescription>
                    Live inventory management with GPS tracking and automated alerts for critical shortages.
                  </CardDescription>
                </CardHeader>
              </Card>
            </Link>

            <Link href="/emergency">
              <Card className="medical-gradient border-border/50 hover:shadow-lg transition-shadow cursor-pointer">
                <CardHeader>
                  <div className="w-12 h-12 bg-destructive/20 rounded-lg flex items-center justify-center mb-4">
                    <Zap className="w-6 h-6 text-destructive" />
                  </div>
                  <CardTitle>Emergency SOS</CardTitle>
                  <CardDescription>
                    Instant emergency alerts to nearby donors and medical facilities for critical situations.
                  </CardDescription>
                </CardHeader>
              </Card>
            </Link>

            <Card className="medical-gradient border-border/50">
              <CardHeader>
                <div className="w-12 h-12 bg-info/20 rounded-lg flex items-center justify-center mb-4">
                  <Users className="w-6 h-6 text-info" />
                </div>
                <CardTitle>Community Network</CardTitle>
                <CardDescription>
                  Connect with a verified network of donors, recipients, and healthcare professionals.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="medical-gradient border-border/50">
              <CardHeader>
                <div className="w-12 h-12 bg-success/20 rounded-lg flex items-center justify-center mb-4">
                  <Shield className="w-6 h-6 text-success" />
                </div>
                <CardTitle>Secure & Private</CardTitle>
                <CardDescription>
                  HIPAA-compliant security with end-to-end encryption for all medical data.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="medical-gradient border-border/50">
              <CardHeader>
                <div className="w-12 h-12 bg-warning/20 rounded-lg flex items-center justify-center mb-4">
                  <Heart className="w-6 h-6 text-warning" />
                </div>
                <CardTitle>Impact Tracking</CardTitle>
                <CardDescription>
                  See the real-world impact of your donations with detailed analytics and success stories.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-muted/20">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-primary mb-2">50K+</div>
              <div className="text-muted-foreground">Lives Saved</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-accent mb-2">24/7</div>
              <div className="text-muted-foreground">Emergency Response</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-success mb-2">98%</div>
              <div className="text-muted-foreground">Match Success Rate</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-info mb-2">500+</div>
              <div className="text-muted-foreground">Partner Hospitals</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Make a Difference?</h2>
          <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join thousands of donors and healthcare professionals using LifeLink to save lives every day.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link href="/register">
              <Button size="lg">Join as Donor</Button>
            </Link>
            <Link href="/hospital-register">
              <Button size="lg" variant="outline">
                Hospital Partnership
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card/50 py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-primary rounded flex items-center justify-center">
                <Heart className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="font-semibold">LifeLink</span>
            </div>
            <div className="text-sm text-muted-foreground">© 2025 LifeLink. Saving lives through technology.</div>
          </div>
        </div>
      </footer>
    </div>
  )
}
