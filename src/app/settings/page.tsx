import { getGlobalProfile, upsertGlobalProfile } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { revalidatePath } from "next/cache";

export default async function SettingsPage() {
  const profile = await getGlobalProfile();

  async function updateProfile(data: FormData) {
    'use server';
    await upsertGlobalProfile({
      name: data.get("name") as string,
      role: data.get("role") as string,
      contact: data.get("contact") as string,
      github: data.get("github") as string,
      website: data.get("website") as string,
      email: data.get("email") as string,
      address: data.get("address") as string,
    });
    revalidatePath("/settings");
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Global Profile Configuration</CardTitle>
          <CardDescription>
            These details will appear on your invoices unless overridden by a client.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={updateProfile} className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Business / Your Name *</Label>
              <Input
                id="name"
                name="name"
                required
                defaultValue={profile?.name || ""}
                placeholder="John Doe"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="role">Role / Tagline</Label>
                <Input
                  id="role"
                  name="role"
                  defaultValue={profile?.role || ""}
                  placeholder="Senior Full-Stack Developer"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="contact">Contact Number</Label>
                <Input
                  id="contact"
                  name="contact"
                  defaultValue={profile?.contact || ""}
                  placeholder="+1 234 567 8900"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="github">GitHub URL</Label>
                <Input
                  id="github"
                  name="github"
                  defaultValue={profile?.github || ""}
                  placeholder="github.com/johndoe"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="website">Website URL</Label>
                <Input
                  id="website"
                  name="website"
                  defaultValue={profile?.website || ""}
                  placeholder="johndoe.com"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  defaultValue={profile?.email || ""}
                  placeholder="john@example.com"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  name="address"
                  defaultValue={profile?.address || ""}
                  placeholder="123 Example St, City"
                />
              </div>
            </div>

            <Button type="submit" className="w-full mt-4">Save Configuration</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
