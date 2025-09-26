"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Heart, Users, Activity, ArrowLeft, ChevronDown, ChevronUp, MoreHorizontal, TrendingUp, BarChart3 } from "lucide-react"
import Link from "next/link"

interface User {
  id: number
  name: string
  email: string
  bloodType: string
  role: string
  donations: number
}

interface Donation {
  id: number
  donor: string
  bloodType: string
  hospital: string
  date: string
  status: string
}

export default function AdminPage() {
  const [users, setUsers] = useState<User[]>([])
  const [donations, setDonations] = useState<Donation[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [userSort, setUserSort] = useState<{ key: keyof User; direction: 'asc' | 'desc' }>({ key: 'name', direction: 'asc' })
  const [donationSort, setDonationSort] = useState<{ key: keyof Donation; direction: 'asc' | 'desc' }>({ key: 'date', direction: 'desc' })
  const [userPage, setUserPage] = useState(1)
  const [donationPage, setDonationPage] = useState(1)
  const [expandedUsers, setExpandedUsers] = useState<Set<number>>(new Set())
  const [expandedDonations, setExpandedDonations] = useState<Set<number>>(new Set())
  const itemsPerPage = 5

  useEffect(() => {
    // Mock data for admin
    setUsers([
      { id: 1, name: "John Doe", email: "john@example.com", bloodType: "O+", role: "donor", donations: 5 },
      { id: 2, name: "Jane Smith", email: "jane@example.com", bloodType: "A-", role: "donor", donations: 3 },
      { id: 3, name: "Hospital Admin", email: "admin@hospital.com", bloodType: "O+", role: "hospital", donations: 0 },
    ])

    setDonations([
      { id: 1, donor: "John Doe", bloodType: "O+", hospital: "General Hospital", date: "2024-12-20", status: "completed" },
      { id: 2, donor: "Jane Smith", bloodType: "A-", hospital: "City Hospital", date: "2024-12-18", status: "completed" },
      { id: 3, donor: "John Doe", bloodType: "O+", hospital: "General Hospital", date: "2024-12-15", status: "pending" },
    ])

    setLoading(false)
  }, [])

  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const filteredDonations = donations.filter(donation =>
    donation.donor.toLowerCase().includes(searchTerm.toLowerCase()) ||
    donation.hospital.toLowerCase().includes(searchTerm.toLowerCase())
  )

  // Sorting functions
  const sortUsers = (key: keyof User) => {
    const direction = userSort.key === key && userSort.direction === 'asc' ? 'desc' : 'asc'
    setUserSort({ key, direction })
  }

  const sortDonations = (key: keyof Donation) => {
    const direction = donationSort.key === key && donationSort.direction === 'asc' ? 'desc' : 'asc'
    setDonationSort({ key, direction })
  }

  // Sorted and paginated data
  const sortedUsers = [...filteredUsers].sort((a, b) => {
    const aVal = a[userSort.key]
    const bVal = b[userSort.key]
    if (aVal < bVal) return userSort.direction === 'asc' ? -1 : 1
    if (aVal > bVal) return userSort.direction === 'asc' ? 1 : -1
    return 0
  })

  const sortedDonations = [...filteredDonations].sort((a, b) => {
    const aVal = a[donationSort.key]
    const bVal = b[donationSort.key]
    if (aVal < bVal) return donationSort.direction === 'asc' ? -1 : 1
    if (aVal > bVal) return donationSort.direction === 'asc' ? 1 : -1
    return 0
  })

  const paginatedUsers = sortedUsers.slice((userPage - 1) * itemsPerPage, userPage * itemsPerPage)
  const paginatedDonations = sortedDonations.slice((donationPage - 1) * itemsPerPage, donationPage * itemsPerPage)

  const totalUserPages = Math.ceil(sortedUsers.length / itemsPerPage)
  const totalDonationPages = Math.ceil(sortedDonations.length / itemsPerPage)

  // Toggle expanded rows
  const toggleUserExpansion = (id: number) => {
    const newExpanded = new Set(expandedUsers)
    if (newExpanded.has(id)) {
      newExpanded.delete(id)
    } else {
      newExpanded.add(id)
    }
    setExpandedUsers(newExpanded)
  }

  const toggleDonationExpansion = (id: number) => {
    const newExpanded = new Set(expandedDonations)
    if (newExpanded.has(id)) {
      newExpanded.delete(id)
    } else {
      newExpanded.add(id)
    }
    setExpandedDonations(newExpanded)
  }

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading admin dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Link href="/dashboard">
                <Button variant="ghost" size="sm" className="scale-hover">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Dashboard
                </Button>
              </Link>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center scale-hover">
                  <Heart className="w-5 h-5 text-primary-foreground" />
                </div>
                <span className="text-xl font-bold text-foreground">LifeLink Admin</span>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        <div className="dashboard-hero mb-8 fade-in">
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-primary-foreground/80">Manage users, donations, and system data</p>
        </div>

        <div className="grid gap-8">
          {/* Stats Cards */}
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="medical-gradient border-border/50 card-hover animate-counter">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Users</p>
                    <p className="text-2xl font-bold text-primary animate-counter">{users.length}</p>
                  </div>
                  <Users className="w-8 h-8 text-primary/20" />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span>Donors</span>
                    <span>{users.filter(u => u.role === 'donor').length}</span>
                  </div>
                  <Progress value={(users.filter(u => u.role === 'donor').length / users.length) * 100} className="h-2" />
                  <div className="flex justify-between text-xs">
                    <span>Hospitals</span>
                    <span>{users.filter(u => u.role === 'hospital').length}</span>
                  </div>
                  <Progress value={(users.filter(u => u.role === 'hospital').length / users.length) * 100} className="h-2" />
                </div>
              </CardContent>
            </Card>

            <Card className="medical-gradient border-border/50 card-hover animate-counter">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Donations</p>
                    <p className="text-2xl font-bold text-accent animate-counter">{donations.length}</p>
                  </div>
                  <Heart className="w-8 h-8 text-accent/20" />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span>Completed</span>
                    <span>{donations.filter(d => d.status === 'completed').length}</span>
                  </div>
                  <Progress value={(donations.filter(d => d.status === 'completed').length / donations.length) * 100} className="h-2" />
                  <div className="flex justify-between text-xs">
                    <span>Pending</span>
                    <span>{donations.filter(d => d.status === 'pending').length}</span>
                  </div>
                  <Progress value={(donations.filter(d => d.status === 'pending').length / donations.length) * 100} className="h-2" />
                </div>
              </CardContent>
            </Card>

            <Card className="medical-gradient border-border/50 card-hover animate-counter">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Active Donors</p>
                    <p className="text-2xl font-bold text-success animate-counter">{users.filter(u => u.role === 'donor').length}</p>
                  </div>
                  <Activity className="w-8 h-8 text-success/20" />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <TrendingUp className="w-4 h-4 text-success" />
                    <span className="text-xs text-success">+12% this month</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <BarChart3 className="w-4 h-4 text-primary" />
                    <span className="text-xs text-primary">Avg 4.2 donations</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Users Table */}
          <Card className="card-hover fade-in">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>User Management</CardTitle>
                <CardDescription>View and manage all registered users</CardDescription>
              </div>
              <Input
                placeholder="Search users..."
                value={searchTerm}
                onChange={handleSearchChange}
                className="max-w-sm"
              />
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => sortUsers('name')}>
                      Name {userSort.key === 'name' && (userSort.direction === 'asc' ? <ChevronUp className="inline w-4 h-4" /> : <ChevronDown className="inline w-4 h-4" />)}
                    </TableHead>
                    <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => sortUsers('email')}>
                      Email {userSort.key === 'email' && (userSort.direction === 'asc' ? <ChevronUp className="inline w-4 h-4" /> : <ChevronDown className="inline w-4 h-4" />)}
                    </TableHead>
                    <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => sortUsers('bloodType')}>
                      Blood Type {userSort.key === 'bloodType' && (userSort.direction === 'asc' ? <ChevronUp className="inline w-4 h-4" /> : <ChevronDown className="inline w-4 h-4" />)}
                    </TableHead>
                    <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => sortUsers('role')}>
                      Role {userSort.key === 'role' && (userSort.direction === 'asc' ? <ChevronUp className="inline w-4 h-4" /> : <ChevronDown className="inline w-4 h-4" />)}
                    </TableHead>
                    <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => sortUsers('donations')}>
                      Donations {userSort.key === 'donations' && (userSort.direction === 'asc' ? <ChevronUp className="inline w-4 h-4" /> : <ChevronDown className="inline w-4 h-4" />)}
                    </TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedUsers.map((user) => (
                    <>
                      <TableRow key={user.id} className="table-row-hover cursor-pointer" onClick={() => toggleUserExpansion(user.id)}>
                        <TableCell className="font-medium">{user.name}</TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={user.bloodType === 'O+' ? 'bg-red-100 text-red-800' : user.bloodType === 'A-' ? 'bg-blue-100 text-blue-800' : ''}>
                            {user.bloodType}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={user.role === 'hospital' ? 'secondary' : 'default'}>
                            {user.role}
                          </Badge>
                        </TableCell>
                        <TableCell>{user.donations}</TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreHorizontal className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                              <DropdownMenuItem>Edit User</DropdownMenuItem>
                              <DropdownMenuItem>View Profile</DropdownMenuItem>
                              <DropdownMenuItem className="text-red-600">Delete User</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                      {expandedUsers.has(user.id) && (
                        <TableRow>
                          <TableCell colSpan={6} className="bg-muted/50 p-4">
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <p className="font-medium">Contact Information</p>
                                <p className="text-sm text-muted-foreground">Phone: +1 (555) 123-4567</p>
                                <p className="text-sm text-muted-foreground">Address: 123 Main St, City, State</p>
                              </div>
                              <div>
                                <p className="font-medium">Donation History</p>
                                <p className="text-sm text-muted-foreground">Last Donation: 2024-12-15</p>
                                <p className="text-sm text-muted-foreground">Total Volume: 1.5L</p>
                              </div>
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </>
                  ))}
                </TableBody>
              </Table>
              {/* Pagination */}
              <div className="flex items-center justify-between mt-4">
                <p className="text-sm text-muted-foreground">
                  Showing {((userPage - 1) * itemsPerPage) + 1} to {Math.min(userPage * itemsPerPage, sortedUsers.length)} of {sortedUsers.length} users
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setUserPage(Math.max(1, userPage - 1))}
                    disabled={userPage === 1}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setUserPage(Math.min(totalUserPages, userPage + 1))}
                    disabled={userPage === totalUserPages}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Donations Table */}
          <Card className="card-hover fade-in">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Donation Records</CardTitle>
                <CardDescription>Track all blood donation activities</CardDescription>
              </div>
              <Input
                placeholder="Search donations..."
                value={searchTerm}
                onChange={handleSearchChange}
                className="max-w-sm"
              />
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => sortDonations('donor')}>
                      Donor {donationSort.key === 'donor' && (donationSort.direction === 'asc' ? <ChevronUp className="inline w-4 h-4" /> : <ChevronDown className="inline w-4 h-4" />)}
                    </TableHead>
                    <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => sortDonations('bloodType')}>
                      Blood Type {donationSort.key === 'bloodType' && (donationSort.direction === 'asc' ? <ChevronUp className="inline w-4 h-4" /> : <ChevronDown className="inline w-4 h-4" />)}
                    </TableHead>
                    <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => sortDonations('hospital')}>
                      Hospital {donationSort.key === 'hospital' && (donationSort.direction === 'asc' ? <ChevronUp className="inline w-4 h-4" /> : <ChevronDown className="inline w-4 h-4" />)}
                    </TableHead>
                    <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => sortDonations('date')}>
                      Date {donationSort.key === 'date' && (donationSort.direction === 'asc' ? <ChevronUp className="inline w-4 h-4" /> : <ChevronDown className="inline w-4 h-4" />)}
                    </TableHead>
                    <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => sortDonations('status')}>
                      Status {donationSort.key === 'status' && (donationSort.direction === 'asc' ? <ChevronUp className="inline w-4 h-4" /> : <ChevronDown className="inline w-4 h-4" />)}
                    </TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedDonations.map((donation) => (
                    <>
                      <TableRow key={donation.id} className="table-row-hover cursor-pointer" onClick={() => toggleDonationExpansion(donation.id)}>
                        <TableCell className="font-medium">{donation.donor}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={donation.bloodType === 'O+' ? 'bg-red-100 text-red-800' : donation.bloodType === 'A-' ? 'bg-blue-100 text-blue-800' : ''}>
                            {donation.bloodType}
                          </Badge>
                        </TableCell>
                        <TableCell>{donation.hospital}</TableCell>
                        <TableCell>{donation.date}</TableCell>
                        <TableCell>
                          <Badge variant={donation.status === 'completed' ? 'default' : 'secondary'}>
                            {donation.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreHorizontal className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                              <DropdownMenuItem>View Details</DropdownMenuItem>
                              <DropdownMenuItem>Update Status</DropdownMenuItem>
                              <DropdownMenuItem className="text-red-600">Cancel Donation</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                      {expandedDonations.has(donation.id) && (
                        <TableRow>
                          <TableCell colSpan={6} className="bg-muted/50 p-4">
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <p className="font-medium">Donation Details</p>
                                <p className="text-sm text-muted-foreground">Volume: 450ml</p>
                                <p className="text-sm text-muted-foreground">Test Results: All Clear</p>
                              </div>
                              <div>
                                <p className="font-medium">Processing Information</p>
                                <p className="text-sm text-muted-foreground">Processed: {donation.status === 'completed' ? 'Yes' : 'Pending'}</p>
                                <p className="text-sm text-muted-foreground">Storage Unit: A-12</p>
                              </div>
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </>
                  ))}
                </TableBody>
              </Table>
              {/* Pagination */}
              <div className="flex items-center justify-between mt-4">
                <p className="text-sm text-muted-foreground">
                  Showing {((donationPage - 1) * itemsPerPage) + 1} to {Math.min(donationPage * itemsPerPage, sortedDonations.length)} of {sortedDonations.length} donations
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setDonationPage(Math.max(1, donationPage - 1))}
                    disabled={donationPage === 1}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setDonationPage(Math.min(totalDonationPages, donationPage + 1))}
                    disabled={donationPage === totalDonationPages}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
