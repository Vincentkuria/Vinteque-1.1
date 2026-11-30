
<script setup lang="ts">
import { ref, computed, watch } from "vue";
import { toast } from "vue-sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface Software {
  id?: string;
  status: "published" | "draft" | "archived";
  companyName: string;
  location: string;
  logo: string;
  barColor: string;
  title: string;
  aboutClient: string;
  deliverables: string;
  aboutImg: string;
  challenge: string;
  solution: string;
  stack: string;
  showcaseImgs: string[];
  showcaseBgColor: string;
  achievements: string[];
  mockupImg: string;
  mockupBgImg: string;
  softwareDescription: string;
}

const props = defineProps<{
  software?: Partial<Software> | null;
}>();

const emit = defineEmits<{
  success: [software: any];
  cancel: [];
}>();

const config = useRuntimeConfig();

const emptyForm = (): Software => ({
  status: "draft",
  companyName: "",
  location: "",
  logo: "",
  barColor: "#000000",
  title: "",
  aboutClient: "",
  deliverables: "",
  aboutImg: "",
  challenge: "",
  solution: "",
  stack: "",
  showcaseImgs: [],
  showcaseBgColor: "#ffffff",
  achievements: [],
  mockupImg: "",
  mockupBgImg: "",
  softwareDescription: "",
});

const form = ref<Software>(emptyForm());

const isEditing = computed(() => !!props.software?.id);

const loading = ref(false);

// Selected image files
const imageFiles = ref({
  logo: null as File | null,
  aboutImg: null as File | null,
  mockupImg: null as File | null,
  mockupBgImg: null as File | null,
});

const showcaseFiles = ref<File[]>([]);

// Image previews
const imagePreviews = ref({
  logo: "",
  aboutImg: "",
  mockupImg: "",
  mockupBgImg: "",
});

const showcasePreviews = ref<string[]>([]);

// Initialize form when editing
watch(
  () => props.software,
  (software) => {
    form.value = {
      ...emptyForm(),
      ...software,
      showcaseImgs: [...(software?.showcaseImgs ?? [])],
      achievements: [...(software?.achievements ?? [])],
    };

    imageFiles.value = {
      logo: null,
      aboutImg: null,
      mockupImg: null,
      mockupBgImg: null,
    };

    showcaseFiles.value = [];

    imagePreviews.value = {
      logo: software?.logo
        ? `${config.public.baseUrl}/${software.logo}`
        : "",
      aboutImg: software?.aboutImg
        ? `${config.public.baseUrl}/${software.aboutImg}`
        : "",
      mockupImg: software?.mockupImg
        ? `${config.public.baseUrl}/${software.mockupImg}`
        : "",
      mockupBgImg: software?.mockupBgImg
        ? `${config.public.baseUrl}/${software.mockupBgImg}`
        : "",
    };

    showcasePreviews.value = (software?.showcaseImgs ?? []).map(
      (image) => `${config.public.baseUrl}/${image}`,
    );
  },
  { immediate: true },
);

// Handle single image selection
const setImage = (
  field: keyof typeof imageFiles.value,
  event: Event,
) => {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];

  if (!file) return;

  if (!file.type.startsWith("image/")) {
    toast.error("Please select an image file");
    input.value = "";
    return;
  }

  imageFiles.value[field] = file;

  const preview = URL.createObjectURL(file);
  imagePreviews.value[field] = preview;
};

// Handle multiple showcase images
const setShowcaseImages = (event: Event) => {
  const input = event.target as HTMLInputElement;
  const files = Array.from(input.files ?? []);

  if (files.some((file) => !file.type.startsWith("image/"))) {
    toast.error("Please select only image files");
    input.value = "";
    return;
  }

  showcaseFiles.value.push(...files);

  showcasePreviews.value.push(
    ...files.map((file) => URL.createObjectURL(file)),
  );

  input.value = "";
};

const removeShowcaseImage = (index: number) => {
  showcasePreviews.value.splice(index, 1);

  if (index < form.value.showcaseImgs.length) {
    form.value.showcaseImgs.splice(index, 1);
  } else {
    showcaseFiles.value.splice(
      index - form.value.showcaseImgs.length,
      1,
    );
  }
};

// Achievements
const addAchievement = () => {
  form.value.achievements.push("");
};

const removeAchievement = (index: number) => {
  form.value.achievements.splice(index, 1);
};

// Reset
const resetForm = () => {
  form.value = emptyForm();

  imageFiles.value = {
    logo: null,
    aboutImg: null,
    mockupImg: null,
    mockupBgImg: null,
  };

  showcaseFiles.value = [];

  imagePreviews.value = {
    logo: "",
    aboutImg: "",
    mockupImg: "",
    mockupBgImg: "",
  };

  showcasePreviews.value = [];
};

// Submit
const submit = async () => {
  if (!form.value.companyName.trim() || !form.value.title.trim()) {
    toast.error("Company name and title are required");
    return;
  }

  loading.value = true;

  try {
    const formData = new FormData();

    // Text fields
    Object.entries(form.value).forEach(([key, value]) => {
      if (
        [
          "id",
          "logo",
          "aboutImg",
          "mockupImg",
          "mockupBgImg",
          "showcaseImgs",
          "achievements",
        ].includes(key)
      ) {
        return;
      }

      if (value !== null && value !== undefined) {
        formData.append(key, String(value));
      }
    });

    // Single image files
    Object.entries(imageFiles.value).forEach(([key, file]) => {
      if (file) {
        formData.append(key, file);
      }
    });

    // Showcase images
    showcaseFiles.value.forEach((file) => {
      formData.append("showcaseImgs", file);
    });
    

    // Achievements
    form.value.achievements.forEach((achievement) => {
      formData.append("achievements", achievement);
    });

    const id = props.software?.id;
    if (id) {
      formData.append("id", id);
    }

    console.log("Submitting form data:", Object.fromEntries(formData.entries()));
    const response = await $fetch( useRuntimeConfig().public.baseUrl + "/software",
      {
        method: id ? "PUT" : "POST",
        body: formData,
      },
    );

    toast.success(
      id
        ? "Case study updated successfully"
        : "Case study created successfully",
    );

    emit("success", response);
  } catch (error: any) {
    toast.error(
      error?.data?.message ?? "Something went wrong",
    );
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <form class="space-y-6" @submit.prevent="submit">

    <!-- BASIC INFORMATION -->
    <Card>
      <CardHeader>
        <CardTitle>Basic Information</CardTitle>
      </CardHeader>

      <CardContent class="grid gap-4 md:grid-cols-2">
        <div class="space-y-2">
          <Label>Company Name *</Label>
          <Input v-model="form.companyName" required />
        </div>

        <div class="space-y-2">
          <Label>Case Study Title *</Label>
          <Input v-model="form.title" required />
        </div>

        <div class="space-y-2">
          <Label>Location</Label>
          <Input
            v-model="form.location"
            placeholder="Nairobi, Kenya"
          />
        </div>

        <div class="space-y-2">
          <Label>Status</Label>
          <Select v-model="form.status">
            <SelectTrigger>
              <SelectValue placeholder="Select status" />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="published">Published</SelectItem>
              <SelectItem value="archived">Archived</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>

    <!-- BRANDING -->
    <Card>
      <CardHeader>
        <CardTitle>Branding</CardTitle>
      </CardHeader>

      <CardContent class="grid gap-6 md:grid-cols-2">

        <div class="space-y-2">
          <Label>Company Logo</Label>
          <Input
            type="file"
            accept="image/*"
            @change="setImage('logo', $event)"
          />

          <img
            v-if="imagePreviews.logo"
            :src="imagePreviews.logo"
            class="h-24 w-24 rounded-md border object-contain p-2"
            alt="Company logo preview"
          />
        </div>

        <div class="space-y-2">
          <Label>About Image</Label>
          <Input
            type="file"
            accept="image/*"
            @change="setImage('aboutImg', $event)"
          />

          <img
            v-if="imagePreviews.aboutImg"
            :src="imagePreviews.aboutImg"
            class="h-24 w-24 rounded-md border object-contain p-2"
            alt="About image preview"
          />
        </div>

        <div class="space-y-2">
          <Label>Bar Color</Label>
          <div class="flex gap-2">
            <Input
              v-model="form.barColor"
              type="color"
              class="w-14 p-1"
            />
            <Input v-model="form.barColor" />
          </div>
        </div>

        <div class="space-y-2">
          <Label>Showcase Background Color</Label>
          <div class="flex gap-2">
            <Input
              v-model="form.showcaseBgColor"
              type="color"
              class="w-14 p-1"
            />
            <Input v-model="form.showcaseBgColor" />
          </div>
        </div>

      </CardContent>
    </Card>

    <!-- CLIENT OVERVIEW -->
    <Card>
      <CardHeader>
        <CardTitle>Client Overview</CardTitle>
      </CardHeader>

      <CardContent class="space-y-4">
        <div class="space-y-2">
          <Label>About Client</Label>
          <Textarea
            v-model="form.aboutClient"
            rows="4"
            placeholder="Tell us about the client..."
          />
        </div>

        <div class="space-y-2">
          <Label>Deliverables</Label>
          <Input
            v-model="form.deliverables"
            placeholder="Web Application, Mobile App, API Integration"
          />
        </div>
      </CardContent>
    </Card>

    <!-- CASE STUDY -->
    <Card>
      <CardHeader>
        <CardTitle>Case Study</CardTitle>
      </CardHeader>

      <CardContent class="space-y-4">
        <div class="space-y-2">
          <Label>Challenge</Label>
          <Textarea
            v-model="form.challenge"
            rows="5"
            placeholder="What challenges did the client face?"
          />
        </div>

        <div class="space-y-2">
          <Label>Solution</Label>
          <Textarea
            v-model="form.solution"
            rows="5"
            placeholder="How did your solution address the challenges?"
          />
        </div>

        <div class="space-y-2">
          <Label>Technology Stack</Label>
          <Input
            v-model="form.stack"
            placeholder="Nuxt, Spring Boot, PostgreSQL, Docker"
          />
        </div>
      </CardContent>
    </Card>

    <!-- SHOWCASE -->
    <Card>
      <CardHeader>
        <CardTitle>Showcase Images</CardTitle>
      </CardHeader>

      <CardContent class="space-y-4">
        <Input
          type="file"
          accept="image/*"
          multiple
          @change="setShowcaseImages"
        />

        <p class="text-sm text-muted-foreground">
          Select multiple images to showcase the software.
        </p>

        <div
          v-if="showcasePreviews.length"
          class="grid grid-cols-2 gap-3 md:grid-cols-4"
        >
          <div
            v-for="(image, index) in showcasePreviews"
            :key="index"
            class="relative"
          >
            <img
              :src="image"
              class="h-32 w-full rounded-md border object-cover"
              :alt="`Showcase image ${index + 1}`"
            />

            <Button
              type="button"
              variant="destructive"
              size="icon"
              class="absolute right-1 top-1 h-7 w-7"
              @click="removeShowcaseImage(index)"
            >
              ×
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- ACHIEVEMENTS -->
    <Card>
      <CardHeader>
        <CardTitle>Achievements</CardTitle>
      </CardHeader>

      <CardContent class="space-y-4">
        <div
          v-for="(achievement, index) in form.achievements"
          :key="index"
          class="flex gap-2"
        >
          <Input
            v-model="form.achievements[index]"
            :placeholder="`Achievement ${index + 1}`"
          />

          <Button
            type="button"
            variant="destructive"
            size="icon"
            @click="removeAchievement(index)"
          >
            ×
          </Button>
        </div>

        <Button
          type="button"
          variant="outline"
          @click="addAchievement"
        >
          + Add Achievement
        </Button>
      </CardContent>
    </Card>

    <!-- MOCKUP -->
    <Card>
      <CardHeader>
        <CardTitle>Software Mockup</CardTitle>
      </CardHeader>

      <CardContent class="space-y-6">

        <div class="space-y-2">
          <Label>Mockup Image</Label>
          <Input
            type="file"
            accept="image/*"
            @change="setImage('mockupImg', $event)"
          />

          <img
            v-if="imagePreviews.mockupImg"
            :src="imagePreviews.mockupImg"
            class="max-h-64 w-full rounded-md border object-contain"
            alt="Mockup preview"
          />
        </div>

        <Separator />

        <div class="space-y-2">
          <Label>Mockup Background Image</Label>
          <Input
            type="file"
            accept="image/*"
            @change="setImage('mockupBgImg', $event)"
          />

          <img
            v-if="imagePreviews.mockupBgImg"
            :src="imagePreviews.mockupBgImg"
            class="max-h-64 w-full rounded-md border object-contain"
            alt="Mockup background preview"
          />
        </div>

        <Separator />

        <div class="space-y-2">
          <Label>Software Description</Label>
          <Textarea
            v-model="form.softwareDescription"
            rows="5"
            placeholder="Describe the software and its impact..."
          />
        </div>

      </CardContent>
    </Card>

    <!-- ACTIONS -->
    <div class="flex justify-end gap-3">
      <UiAlertDialog>
        <UiAlertDialogTrigger as-child>
          
          <Button
            type="button"
            variant="outline"
            >
            Cancel
          </Button>
          
        </UiAlertDialogTrigger>

        <UiAlertDialogContent>
          <UiAlertDialogHeader>
            <UiAlertDialogTitle
              >Discard Changes?</UiAlertDialogTitle
            >
            <UiAlertDialogDescription>
              Note: Changes will not be saved
            </UiAlertDialogDescription>
          </UiAlertDialogHeader>
          <UiAlertDialogFooter>
            <UiAlertDialogCancel> No </UiAlertDialogCancel>
            <UiAlertDialogAction @click="emit('cancel')">
              Yes
            </UiAlertDialogAction>
          </UiAlertDialogFooter>
        </UiAlertDialogContent>
      </UiAlertDialog>

      <UiAlertDialog>
        <UiAlertDialogTrigger as-child>
          
          <Button
            type="button"
            variant="outline"
            >
            Reset
          </Button>
          
        </UiAlertDialogTrigger>

        <UiAlertDialogContent>
          <UiAlertDialogHeader>
            <UiAlertDialogTitle
              >Reset Form?</UiAlertDialogTitle
            >
            <UiAlertDialogDescription>
              Note: Changes will not be saved
            </UiAlertDialogDescription>
          </UiAlertDialogHeader>
          <UiAlertDialogFooter>
            <UiAlertDialogCancel> No </UiAlertDialogCancel>
            <UiAlertDialogAction @click="resetForm">
              Yes
            </UiAlertDialogAction>
          </UiAlertDialogFooter>
        </UiAlertDialogContent>
      </UiAlertDialog>
      

      <Button type="submit" :disabled="loading">
        {{
          loading
            ? "Saving..."
            : isEditing
              ? "Update Software"
              : "Create Software"
        }}
      </Button>
    </div>

  </form>
</template>
