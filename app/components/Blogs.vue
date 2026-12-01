<script setup lang="ts">
import { Delete, Edit, PlusCircle, Trash2 } from "lucide-vue-next";
import { useForm, Field as VeeField } from "vee-validate";
import Field from "./ui/field/Field.vue";
import Input from "./ui/input/Input.vue";
import Select from "./ui/select/Select.vue";
import SelectTrigger from "./ui/select/SelectTrigger.vue";
import SelectValue from "./ui/select/SelectValue.vue";
import SelectContent from "./ui/select/SelectContent.vue";
import SelectLabel from "./ui/select/SelectLabel.vue";
import SelectItem from "./ui/select/SelectItem.vue";
import FieldError from "./ui/field/FieldError.vue";
import { toast } from "vue-sonner";

const currentPage = ref(1);
const pageSize = ref(10);
const bodyErrors = ref<Array<string>>([]);
const statusErrors = ref<Array<string>>([]);
const imgErrors = ref<Array<string>>([]);
const titleErrors = ref<Array<string>>([]);

const { data, refresh, status } = await useFetch(
  useRuntimeConfig().public.baseUrl + "/blogs",
  {
    method: "GET",
    query: () => ({
      page: currentPage.value - 1,
      size: pageSize.value,
    }),
    credentials: "include",
  },
);
const editorElement = ref<HTMLElement | null>(null);
const quill = ref<any>(null);
const open = ref(false);
const drawer = ref({
  title: "New Blog",
  subtitle: "This is a new blog",
});
const blogForm = ref({
  id: null as string | null,
  title: "",
  heroImg: null as File | null,
  status: "draft",
  body: "",
});

watch(
  open,
  async (isOpen) => {
    blogForm.value.heroImg = null;

    if (blogForm.value.id) {
      drawer.value.title = "Updating Blog";
      drawer.value.subtitle = "You are updating a blog";
    } else {
      drawer.value = {
        title: "New Blog",
        subtitle: "This is a new blog",
      };
    }

    if (!isOpen) return;

    await nextTick();

    const { default: Quill } = await import("quill");

    quill.value = new Quill(editorElement.value!, {
      theme: "snow",
      placeholder: "Write something...",
      modules: {
        toolbar: [
          ["bold", "italic", "underline"],
          [{ header: [1, 2, 3, false] }],
          [{ list: "ordered" }, { list: "bullet" }],
          ["link", "image"],
          ["clean"],
        ],
      },
    });

    // Restore previously entered content
    quill.value.root.innerHTML = blogForm.value.body || "";

    // Listen for changes
    quill.value.on("text-change", () => {
      const html = quill.value.root.innerHTML;
      if (!html) {
        bodyErrors.value.push("the body is required");
      } else {
        bodyErrors.value = [];
      }

      blogForm.value.body = html;
    });
  },
  { flush: "post" },
);

const handleSubmit = async () => {
  if (blogForm.value.id) {
    await updateBlog();
  } else {
    await uploadBlog();
  }
};

const updateBlog = async () => {
  if (!blogForm.value.title) {
    titleErrors.value.push("the title is required");
  } else {
    titleErrors.value = [];
  }

  if (!blogForm.value.body) {
    bodyErrors.value.push("the body is required");
  } else {
    bodyErrors.value = [];
  }

  if (!blogForm.value.status) {
    statusErrors.value.push("the status is required");
  } else {
    statusErrors.value = [];
  }

  if (
    bodyErrors.value.length > 0 ||
    statusErrors.value.length > 0 ||
    titleErrors.value.length > 0 ||
    !blogForm.value.id
  ) {
    return;
  }

  const formData = new FormData();
  formData.append("id", blogForm.value.id);
  formData.append("title", blogForm.value.title);
  if (blogForm.value.heroImg)
    formData.append("heroImg", blogForm.value.heroImg!);
  formData.append("status", blogForm.value.status);
  formData.append("body", blogForm.value.body);

  await $fetch(useRuntimeConfig().public.baseUrl + "/blogs", {
    method: "PUT",
    body: formData,
    credentials: "include",
    onResponse({ response }) {
      if (response.status === 200) {
        toast.success("Blog updated successfully");
        open.value = false;
        refresh();
      } else {
        toast.error("Failed to updating blog");
      }
    },
  });
};

const uploadBlog = async () => {
  if (!blogForm.value.title) {
    titleErrors.value.push("the title is required");
  } else {
    titleErrors.value = [];
  }

  if (!blogForm.value.heroImg) {
    imgErrors.value.push("the hero image is required");
  } else {
    imgErrors.value = [];
  }

  if (!blogForm.value.body) {
    bodyErrors.value.push("the body is required");
  } else {
    bodyErrors.value = [];
  }

  if (!blogForm.value.status) {
    statusErrors.value.push("the status is required");
  } else {
    statusErrors.value = [];
  }

  if (
    bodyErrors.value.length > 0 ||
    statusErrors.value.length > 0 ||
    imgErrors.value.length > 0 ||
    titleErrors.value.length > 0
  ) {
    return;
  }

  const formData = new FormData();
  formData.append("title", blogForm.value.title);
  formData.append("heroImg", blogForm.value.heroImg!);
  formData.append("status", blogForm.value.status);
  formData.append("body", blogForm.value.body);

  await $fetch(useRuntimeConfig().public.baseUrl + "/blogs", {
    method: "POST",
    body: formData,
    credentials: "include",
    onResponse({ response }) {
      if (response.status === 201) {
        toast.success("Blog uploaded successfully");
        open.value = false;
        refresh();
      } else {
        toast.error("Failed to upload blog");
      }
    },
  });
};

const deleteBlog = async (id: string) => {
  await $fetch(useRuntimeConfig().public.baseUrl + "/blogs/" + id, {
    method: "DELETE",
    credentials: "include",
    onResponse({ response }) {
      if (response.status === 200) {
        toast.success("Blog deleted successfully");
        refresh();
      } else {
        toast.error("Failed to delete blog");
      }
    },
  });
};
</script>

<template>
  <div class="w-full h-[90%] p-2">
    <Teleport to="#top-bar-actions">
      <UiDrawer v-model:open="open">
        <UiDrawerTrigger>
          <UiButton class="mb-2">
            <PlusCircle /> <span>New Blog</span>
          </UiButton>
        </UiDrawerTrigger>
        <UiDrawerContent class="min-h-fit mx-10 px-10 py-10">
          <UiDrawerHeader>
            <UiDrawerTitle>{{ drawer.title }}</UiDrawerTitle>
            <UiDrawerDescription>{{ drawer.subtitle }}</UiDrawerDescription>
          </UiDrawerHeader>

          <div
            class="w-full max-w-6xl max-h-screen overflow-y-scroll scrollbar-thin"
          >
            <form @submit.prevent="handleSubmit" class="space-y-4">
              <VeeField name="title">
                <Field :data-invalid="!!titleErrors.length">
                  <FieldLabel> Title </FieldLabel>
                  <Input
                    @input="
                      () => {
                        titleErrors = [];
                      }
                    "
                    type="text"
                    v-model="blogForm.title"
                    :aria-invalid="!!titleErrors.length"
                  />
                  <FieldError
                    :errors="titleErrors"
                    v-if="!!titleErrors.length"
                  />
                </Field>
              </VeeField>

              <VeeField name="heroImg">
                <Field :data-invalid="!!imgErrors.length">
                  <FieldLabel> Hero Section Image </FieldLabel>
                  <Input
                    type="file"
                    accept="image/*"
                    @change="
                      (event: Event) => {
                        const file = (event.target as HTMLInputElement)
                          .files?.[0];
                        blogForm.heroImg = file || null;
                        imgErrors = [];
                      }
                    "
                    :aria-invalid="!!imgErrors.length"
                  />
                  <FieldError :errors="imgErrors" v-if="!!imgErrors.length" />
                </Field>
              </VeeField>

              <VeeField name="status">
                <Field :data-invalid="!!statusErrors.length">
                  <UiFieldLabel> Status </UiFieldLabel>

                  <Select
                    v-model:model-value="blogForm.status"
                    :aria-invalid="!!statusErrors.length"
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectLabel>Select status</SelectLabel>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="publish">Published</SelectItem>
                      <SelectItem value="archived">Archived</SelectItem>
                    </SelectContent>
                  </Select>

                  <FieldError
                    :errors="statusErrors"
                    v-if="!!statusErrors.length"
                  />
                </Field>
              </VeeField>

              <VeeField name="body">
                <Field :data-invalid="!!bodyErrors.length">
                  <UiFieldLabel> Body </UiFieldLabel>
                  <div
                    ref="editorElement"
                    class="max-h-[80dvh] overflow-y-scroll scrollbar-thin"
                  ></div>
                  <FieldError :errors="bodyErrors" v-if="!!bodyErrors.length" />
                </Field>
              </VeeField>
              <UiButton type="submit">Submit</UiButton>
            </form>
          </div>
        </UiDrawerContent>
      </UiDrawer>
    </Teleport>
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      <div v-for="item in (data as any)?.content">
        <UiDrawer>
          <div
            class="w-full h-90 bg-white rounded-2xl shadow-lg shadow-gray-300 hover:cursor-pointer transition-all duration-200"
          >
            <UiDrawerTrigger as-child>
              <div class="h-[60%] w-full bg-green-400">
                <NuxtImg
                  format="webp"
                  alt="blog image"
                  :src="useRuntimeConfig().public.baseUrl + `/${item.heroImg}`"
                  class="h-full w-full object-cover object-center"
                />
              </div>
              <div class="p-3">
                <span class="font-mono text-sm">{{
                  simplifyDate(item.createdAt)
                }}</span>
                <h2 class="w-full font-Berlin-sans-fb text-lg line-clamp-2">
                  {{ item.title }}
                </h2>
              </div>
            </UiDrawerTrigger>

            <div class="flex justify-end">
              <div class="w-fit h-fit flex flex-row gap-5 me-2">
                <Edit
                  :size="16"
                  @click="
                    () => {
                      blogForm.id = item.id;
                      blogForm.title = item.title;
                      blogForm.status = item.status;
                      blogForm.body = item.body;
                      open = true;
                    }
                  "
                />

                <UiAlertDialog>
                  <UiAlertDialogTrigger as-child>
                    <Trash2 :size="16" />
                  </UiAlertDialogTrigger>

                  <UiAlertDialogContent>
                    <UiAlertDialogHeader>
                      <UiAlertDialogTitle
                        >Are you sure you want to delete?</UiAlertDialogTitle
                      >
                      <UiAlertDialogDescription>
                        Note: Blogs deleted can not be recovered
                      </UiAlertDialogDescription>
                    </UiAlertDialogHeader>
                    <UiAlertDialogFooter>
                      <UiAlertDialogCancel> No </UiAlertDialogCancel>
                      <UiAlertDialogAction @click="deleteBlog(item.id)">
                        Yes
                      </UiAlertDialogAction>
                    </UiAlertDialogFooter>
                  </UiAlertDialogContent>
                </UiAlertDialog>
              </div>
            </div>
          </div>

          <UiDrawerContent class="">
            <div class="px-5 md:px-20 my-5 overflow-y-scroll">
              <h1 class="font-Berlin-sans-fb text-3xl md:text-5xl">
                {{ item.title }}
              </h1>
              <span class="font-mono text-sm">{{
                simplifyDate(item.createdAt)
              }}</span>
              <div class="my-5 w-full h-[40vh] md:h-[60vh] bg-gray-400">
                <NuxtImg
                  format="webp"
                  alt="blog top display image"
                  :src="useRuntimeConfig().public.baseUrl + `/${item.heroImg}`"
                  class="w-full h-full object-cover"
                />
              </div>

              <!-- blogs body -->
              <!--TODO add quill editor and use its class-->
              <div v-html="item.body" class="reset-tw my-10" />
            </div>
          </UiDrawerContent>
        </UiDrawer>
      </div>
    </div>
  </div>

  <div class="w-full h-[10%]">
    <UiPagination
      v-slot="{ page }"
      v-model:page="currentPage"
      :items-per-page="pageSize"
      :total="(data as any)?.totalElements"
      :default-page="1"
    >
      <UiPagination-content v-slot="{ items }">
        <UiPagination-previous />
        <template v-for="(item, index) in items" :key="index">
          <UiPaginationItem
            v-if="item.type === 'page'"
            :value="item.value"
            :is-active="item.value === page"
          >
            {{ item.value }}
          </UiPaginationItem>
        </template>
        <UiPagination-ellipsis :Index="4" />
        <UiPagination-next />
      </UiPagination-content>
    </UiPagination>
  </div>
</template>

<style scoped>
.reset-tw,
.reset-tw * {
  all: revert !important;
}
</style>
