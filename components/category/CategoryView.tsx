"use client";

import { useGetInfiniteBales } from "@/api/bale";
import ProductCard from "@/components/product/ProductCard";
import { Button } from "@/components/ui";
import { Accordion } from "@/components/ui/accordion";
import * as Slider from "@radix-ui/react-slider";
import { Suspense, useEffect, useMemo, useRef } from "react";
import {
  RiArrowDownSLine,
  RiGlobeLine,
  RiLoader5Line,
  RiMoneyDollarBoxFill,
  RiSignalWifiErrorLine,
  RiStarFill,
} from "react-icons/ri";
import { useFilter } from "@/hooks/use-filters";
import * as fbq from "@/lib/fpixel";
import NotFoundView from "@/components/NotFoundView";

type Props = {
  slug: string | null;
};

const CategoryContent = ({ slug }: Props) => {
  const {
    filters,
    tempFilters,
    setTempFilters,
    updateFilters,
    clearFilters,
    hasActiveFilters,
  } = useFilter();

  // The slug always wins, so clearFilters() can't remove it
  const effectiveFilters = useMemo(
    () => ({
      ...filters,
      categories: [],
      categorySlug: slug ?? undefined,
    }),
    [filters, slug],
  );

  const {
    data,
    isPending,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useGetInfiniteBales(effectiveFilters);

  const allBales = data?.pages.flatMap((page) => page.data) ?? [];

  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    fbq.pageview();
  }, []);

  useEffect(() => {
    if (!loadMoreRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 0.5, root: scrollContainerRef.current },
    );
    observer.observe(loadMoreRef.current);
    return () => observer.disconnect();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const supplierRatings = ["1", "2", "3", "4", "5"];

  const categoryName = slug
    ?.split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

  return (
    <section className="pt-16 lg:pt-24">
      <div className="md:px-10 lg:px-20 flex flex-col md:flex-row gap-8 items-start h-[calc(100vh-6rem)] mb-10">
        <div className="hidden lg:flex lg:flex-col basis-full lg:basis-1/5 p-4 rounded-xl bg-(--bg-surface) overflow-y-auto overflow-x-visible h-fit relative no-scrollbar">
          <div className="flex justify-between items-center">
            <h2 className="text-xl">Filters</h2>
            <span
              className="text-(--primary) cursor-pointer text-sm"
              onClick={clearFilters}
            >
              Clear All
            </span>
          </div>
          <Accordion defaultOpenId="two">
            <Accordion.Item id="two">
              <Accordion.Trigger id="two">
                <div className="flex items-center gap-2">
                  <RiMoneyDollarBoxFill />
                  <span>Price Range</span>
                </div>
                <RiArrowDownSLine className="transition-transform data-[state=open]:rotate-180" />
              </Accordion.Trigger>
              <Accordion.Content id="two">
                <Slider.Root
                  className="relative flex items-center w-full h-5 my-2"
                  value={[
                    tempFilters.priceRange!.min,
                    tempFilters.priceRange!.max,
                  ]}
                  max={100000}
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
                    &#8358;{tempFilters.priceRange!.min.toLocaleString()}
                  </span>

                  {/* Max Thumb */}
                  <Slider.Thumb className="relative block w-4 h-4 bg-(--primary) rounded-full" />
                  <span className="absolute top-5 right-0 translate-x-1/4 text-[10px] text-gray-700 whitespace-nowrap">
                    &#8358;{tempFilters.priceRange!.max.toLocaleString()}
                  </span>
                </Slider.Root>
              </Accordion.Content>
            </Accordion.Item>
            <Accordion.Item id="three">
              <Accordion.Trigger id="three">
                <div className="flex items-center gap-2">
                  <RiStarFill />
                  <span>Supplier Rating</span>
                </div>
                <RiArrowDownSLine className="transition-transform data-[state=open]:rotate-180" />
              </Accordion.Trigger>
              <Accordion.Content id="three">
                {supplierRatings.map((rating, index) => (
                  <div className="my-2 flex items-center gap-2" key={index}>
                    <input
                      type="checkbox"
                      value={rating}
                      onChange={(e) =>
                        setTempFilters((prev) => ({
                          ...prev,
                          supplierRating: e.target.value,
                        }))
                      }
                      checked={
                        tempFilters.supplierRating?.includes(rating) || false
                      }
                    />

                    <div className="flex items-center">
                      {Array.from({ length: Number(rating) }).map((_, i) => (
                        <RiStarFill key={i} />
                      ))}
                    </div>
                  </div>
                ))}
              </Accordion.Content>
            </Accordion.Item>
            <Accordion.Item id="four">
              <Accordion.Trigger id="four">
                <div className="flex items-center gap-2">
                  <RiGlobeLine />
                  <span>Market Location</span>
                </div>
                <RiArrowDownSLine className="transition-transform data-[state=open]:rotate-180" />
              </Accordion.Trigger>
              <Accordion.Content id="four">
                {["Yiwu", "Guangzhou", "Shenzhen", "Rest of the markets"].map(
                  (loc) => (
                    <div className="my-2 flex items-center gap-2" key={loc}>
                      <input type="checkbox" />
                      {loc}
                    </div>
                  ),
                )}
              </Accordion.Content>
            </Accordion.Item>
          </Accordion>
          <Button
            primary
            className="mt-5"
            isFullWidth
            onClick={updateFilters}
          >
            Apply
          </Button>
        </div>

        <div className="w-full basis-full lg:basis-4/5 flex flex-col h-full overflow-hidden">
          <div className="p-4 rounded-xl bg-(--bg-surface) hidden md:flex justify-between items-center mb-6 shrink-0">
            <h1 className="text-lg font-semibold capitalize">
              {slug?.replace(/-/g, " ")}
            </h1>
            <p className="text-sm">
              Found <strong>{allBales.length}</strong> products
            </p>
          </div>

          {/* Scrollable product container — scroll happens here, not on the page */}
          <div
            ref={scrollContainerRef}
            className="p-4 rounded-xl bg-(--bg-surface) overflow-y-auto flex-1 no-scrollbar"
          >
            {isPending ? (
              <div className="flex items-center justify-center min-h-75 w-full">
                <RiLoader5Line
                  className="animate-spin text-(--primary)"
                  size={60}
                />
              </div>
            ) : error ? (
              <div className="flex flex-col gap-4 justify-center items-center w-full min-h-75">
                <RiSignalWifiErrorLine size={48} />
                <p className="text-xl">Products not found</p>
              </div>
            ) : allBales.length === 0 ? (
              <NotFoundView
                variant="no-products"
                categoryName={categoryName}
                onReset={hasActiveFilters ? clearFilters : undefined}
              />
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 md:gap-4">
                {allBales.map((bale) => (
                  <ProductCard bale={bale} key={bale.id} />
                ))}
              </div>
            )}

            {/* Sentinel lives inside the scroll container */}
            <div ref={loadMoreRef} className="flex justify-center py-8">
              {isFetchingNextPage && (
                <RiLoader5Line
                  size={32}
                  className="animate-spin text-(--primary)"
                />
              )}
              {!hasNextPage && allBales.length > 0 && (
                <p className="text-sm text-(--text-muted)">
                  You've reached the end
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const CategoryViewFallback = () => (
  <div className="flex justify-center items-center w-full min-h-[50vh] pt-24">
    <RiLoader5Line size={48} className="animate-spin text-(--primary)" />
  </div>
);

const CategoryView = ({ slug }: Props) => {
  return (
    <Suspense fallback={<CategoryViewFallback />}>
      <CategoryContent slug={slug} />
    </Suspense>
  );
};

export default CategoryView;