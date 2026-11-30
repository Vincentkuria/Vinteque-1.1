<script setup lang="ts">
import { PlusCircle } from 'lucide-vue-next';

const { data, error, pending, status, refresh } = await useFetch(
  useRuntimeConfig().public.baseUrl + `/software`,
  {
    method: "get",
    headers: {
      "Content-Type": "application/json",
    },
    timeout: 3000,
  },
);

const customStyling = (logoUrl: string) => {
  const img = useRuntimeConfig().public.baseUrl + `/${logoUrl}`;
  return `background-image: url(${img}); background-position: center; background-size: cover`;
};

const newcase=ref(false)   
const softwareToEdit = ref(null);

</script>

<template>
  <Teleport to="#top-bar-actions">
      <UiButton
        v-if="!newcase"
        class="bg-primary text-white hover:bg-primary/80"
        @click="newcase = true"
      >
        <PlusCircle />
        <span>Add Case Study</span>
      </UiButton>

    </Teleport>
  <div>

    <CaseModifier
      v-if="newcase"
      :software="softwareToEdit"
      @success="(software:any) => {
        newcase = false;
        refresh();
      }"

      @cancel="()=>{
        newcase=false
      }"
    />

    
    <div v-else class="grid md:grid-cols-2">

      <ClientOnly v-for="item in (data as any)?.content" class="m-2">
          <UiCardContainer
            class="shadow-lg drop-shadow-zinc-100/50 shadow-zinc-800/50 hover:cursor-pointer"
          >
            <UiCardBody
              class="flex flex-col w-full md:w-[45dvw] justify-between p-5"
              :style="customStyling(item.mockupBgImg)"
            >
              <UiCardItem
                class="h-3/12 flex flex-row gap-3 items-center"
                :translate-z="50"
              >
                <NuxtImg
                  format="webp"
                  alt="case study company's logo"
                  :src="useRuntimeConfig().public.baseUrl + `/${item.logo}`"
                  class="object-contain h-full"
                />
                <h3 class="font-bold text-lg">{{ item.title }}</h3>
              </UiCardItem>
              <UiCardItem class="h-6/12 w-full" :translate-z="100">
                <NuxtImg
                  format="webp"
                  alt="software display on a gadget for case study"
                  :src="
                    useRuntimeConfig().public.baseUrl + `/${item.mockupImg}`
                  "
                  class="object-contain w-full h-full"
                />
              </UiCardItem>
              <UiCardItem :translate-z="50" class="h-fit w-full">
                <p class="line-clamp-3">
                  {{ item.softwareDescription }}
                </p>
              </UiCardItem>
              <UiButton
                class="bg-primary text-white hover:bg-primary/80 mt-2"
                @click="() => {
                  softwareToEdit = item;
                  newcase = true;
                }"
              >
                Edit Case Study
              </UiButton>
            </UiCardBody>
          </UiCardContainer>
      </ClientOnly>
    </div>
  </div>
</template>