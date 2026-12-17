"use client"

import React, { useState } from 'react'
// @ts-ignore
import Modal from "react-modal";
import { Button, Input } from '../ui';
import { RiArrowDownSLine, RiCloseLine, RiLoader5Line, RiStarFill } from 'react-icons/ri';
import { TermKey, useFilter } from '@/hooks/use-filters';
import { useGetCategories, useGetSubCategory } from '@/api/product';
import { BaleFilters, CategoryDetails } from '@/types/types';
import * as Slider from "@radix-ui/react-slider";
import { useQuery } from '@tanstack/react-query';
import { ProductType, SubCategory } from '@/types/baletype';
import http from '@/lib/http';
import { usePathname, useRouter } from 'next/navigation';

type Props = {
  isModalOpen: boolean;
  setIsModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const slugify = (value: string) =>
  value.trim().toLowerCase().replace(/\s+/g, "-");

type CategoryItemProps = {
  category: CategoryDetails;
  isOpen: boolean;
  tempFilters: BaleFilters;
  onToggle: () => void;
  onNavigate: () => void;
  onSelect: (key: TermKey, id: number) => void;
};

const fetchSubCategories = async (
  categoryId: number,
): Promise<SubCategory[]> => {
  const res = await http.get(`/category/category/${categoryId}`);
  return res?.data?.data?.subCategories ?? [];
};

const CategoryItem = ({
  category, isOpen, tempFilters, onToggle, onNavigate, onSelect,
}: CategoryItemProps) => {
  const { data: subCategories = [], isPending } = useQuery({
    queryKey: ["sub-category", category.id],
    queryFn: () => fetchSubCategories(category.id),
    staleTime: 5 * 60 * 1000,
    enabled: isOpen, // only fetch when expanded
  });

  return (
    <div className="border-b border-(--border-default)">
      <div className="flex items-center justify-between">
        {/* Category name navigates to its page */}
        <button
          type="button"
          onClick={onNavigate}
          className="flex-1 text-left px-2 py-2 truncate hover:text-(--primary)"
        >
          {category.name}
        </button>

        {/* Chevron toggles the dropdown */}
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isOpen}
          aria-label={`Toggle ${category.name} sub-categories`}
          className="p-2"
        >
          <RiArrowDownSLine
            size={20}
            className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
          />
        </button>
      </div>

      {isOpen && (
        <div className="pl-4 pb-2">
          {isPending ? (
            <RiLoader5Line size={20} className="animate-spin text-(--primary) my-2" />
          ) : subCategories.length === 0 ? (
            <span className="text-sm text-(--text-muted)">No sub-categories</span>
          ) : (
            subCategories.map((sub: SubCategory) => {
              const subChecked = tempFilters.subCategories?.includes(sub.id);
              return (
                <div key={sub.id} className="my-2">
                  <button
                    type="button"
                    onClick={() => onSelect("subCategories", sub.id)}
                    className={`font-bold px-2 py-1 text-left w-full rounded-lg ${
                      subChecked ? "bg-(--primary)/10 text-(--primary)" : ""
                    }`}
                  >
                    {sub.name}
                  </button>

                  <div className="pl-4">
                    {sub.productTypes.map((type: ProductType) => {
                      const typeChecked = tempFilters.productTypes?.includes(type.id);
                      return (
                        <button
                          key={type.id}
                          type="button"
                          onClick={() => onSelect("productTypes", type.id)}
                          className={`block w-full text-left px-2 py-1 text-sm ${
                            typeChecked ? "text-(--primary)" : ""
                          }`}
                        >
                          {type.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};

const FilterModal = ({ isModalOpen, setIsModalOpen }: Props) => {
  const router = useRouter();
  const pathname = usePathname();
  const [openCategoryId, setOpenCategoryId] = useState<number | null>(null);

  const {
    setTempFilters,
    tempFilters,
    updateFilters,
    clearFilters,
    selectTerm,
  } = useFilter();

  const { data: categories, isPending: isCategoriesPending, error: isCategoriesError } = useGetCategories();

  const supplierRatings = ["1", "2", "3", "4", "5"];

  const handle = () => {
    updateFilters();
    setIsModalOpen(false);
  };

  const handleSelect = (key: TermKey, id: number) => {
    selectTerm(key, id);
    setIsModalOpen(false);

    // Sub-categories and product types live on the products page
    if (pathname?.startsWith("/category")) {
      router.push("/products");
    }
  };

  const goToCategory = (category: CategoryDetails) => {
    router.push(`/category/${category.categorySlug ?? slugify(category.name)}`);
    setIsModalOpen(false);
  };

  return (
    <Modal
      isOpen={isModalOpen}
      onRequestClose={() => setIsModalOpen(false)}
      contentLabel="Search Modal"
      ariaHideApp={false}
      style={{
        overlay: {
          backgroundColor: "rgba(0,0,0,0.7)",
          zIndex: 100,
        },
        content: {
          width: "90%",
          top: "10%",
          left: "5%",
          height: "80%",
          backgroundColor: "var(--bg-page)",
          borderRadius: "10px",
          border: "none",
        },
      }}
    >
      <button
        onClick={() => setIsModalOpen(false)}
        className="absolute block ml-auto shrink-0 right-4 text-(--text-muted)"
      >
        <RiCloseLine size={20} />
      </button>
      <div className="mt-8">
        <div className="w-full flex justify-between items-center">
          <h1 className="text-lg mb-.5">Filters</h1>
          <span
            className="text-(--primary) cursor-pointer text-sm"
            onClick={clearFilters}
          >
            Clear All
          </span>
        </div>
        <div className="mt-4">
          <h2 className="font-semibold">Categories</h2>
          <div className="mt-1">
            {isCategoriesError ? (
              <div>No categories found</div>
            ) : isCategoriesPending ? (
              <div className="my-6">
                <RiLoader5Line size={24} className="animate-spin text-(--primary)" />
              </div>
            ) : categories.length === 0 ? (
              <div>No categories found</div>
            ) : (
              categories.map((category: CategoryDetails) => (
                <CategoryItem
                  key={category.id}
                  category={category}
                  tempFilters={tempFilters}
                  isOpen={openCategoryId === category.id}
                  onToggle={() =>
                    setOpenCategoryId((prev) => (prev === category.id ? null : category.id))
                  }
                  onNavigate={() => goToCategory(category)}
                  onSelect={handleSelect}
                />
              ))
            )}
          </div>
        </div>
        <div className="mt-8">
          <h2 className="font-semibold">Price Range</h2>
          <div className="mt-1">
            <Slider.Root
              className="relative flex items-center w-full h-5 my-2"
              value={[tempFilters.priceRange!.min, tempFilters.priceRange!.max]}
              max={99999999}
              step={1}
              onValueChange={([min, max]) =>
                setTempFilters((prev) => ({
                  ...prev,
                  priceRange: { min, max },
                }))
              }
            >
              <Slider.Track className="relative h-1 w-full bg-gray-300 rounded">
                <Slider.Range className="absolute h-full bg-(--primary)" />
              </Slider.Track>

              {/* Min Thumb */}
              <Slider.Thumb className="relative block w-4 h-4 bg-(--primary) rounded-full" />
              <span className="absolute top-5 left-0 -translate-x-1/4 text-[10px] text-gray-700 whitespace-nowrap">
                {tempFilters.priceRange!.min}
              </span>

              {/* Max Thumb */}
              <Slider.Thumb className="relative block w-4 h-4 bg-(--primary) rounded-full" />
              <span className="absolute top-5 right-0 translate-x-1/4 text-[10px] text-gray-700 whitespace-nowrap">
                {tempFilters.priceRange!.max}
              </span>
            </Slider.Root>
          </div>
        </div>
        <div className="mt-8">
          <h2 className="font-semibold">Supplier Rating</h2>
          <div className="mt-1">
            <Input
              element="input"
              input_type="checkbox"
              value={String(tempFilters.supplierRating)}
              name="supplierRating"
              handler={(e) =>
                setTempFilters((prev) => ({
                  ...prev,
                  supplierRating: e.target.value,
                }))
              }
              checkboxOptions={supplierRatings.map((rating) => ({
                value: rating,
                node: (
                  <>
                    {rating} <RiStarFill />
                  </>
                ),
              }))}
            />
          </div>
        </div>
        <div className="my-8">
          <h2 className="font-semibold">Market Location</h2>
          <div className="mt-1">
            {["Yiwu", "Guangzhou", "Shenzhen", "Rest of the markets"].map(
              (loc) => (
                <div className="my-2 flex items-center gap-2" key={loc}>
                  <input type="checkbox" />
                  {loc}
                </div>
              ),
            )}
          </div>
        </div>
        <Button
          primary
          className="mt-5"
          isFullWidth
          onClick={handle}
        >
          Apply
        </Button>
      </div>
    </Modal>
  );
}

export default FilterModal