import React, { useMemo, useState } from 'react';
import { Filter, Search, UserPlus, Users } from 'lucide-react';
import { Department, MemberPublic, SiteContent } from '../types/organization';
import {
  extractAvailableBloodGroups,
  extractUniqueDesignations,
  filterAndSortMembers,
  groupMembersByDepartment,
  MemberSortOption,
  toBengaliDigits,
} from '../utils/memberLogic';
import { SmartIdCard } from './SmartIdCard';

interface MembersSectionProps {
  members: MemberPublic[];
  departments: Department[];
  siteContent: SiteContent;
  loading: boolean;
  onSelectMember: (member: MemberPublic) => void;
  onApplyClick: () => void;
  onAdminClick: () => void;
}

export const MembersSection: React.FC<MembersSectionProps> = ({
  members,
  departments,
  siteContent,
  loading,
  onSelectMember,
  onApplyClick,
  onAdminClick,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState<string>('all');
  const [selectedDesignation, setSelectedDesignation] = useState<string>('all');
  const [selectedBloodGroup, setSelectedBloodGroup] = useState<string>('all');
  const [sortBy, setSortBy] = useState<MemberSortOption>('sortOrder');

  const activeMembers = useMemo(() => members.filter((m) => m.isActive), [members]);
  const designations = useMemo(() => extractUniqueDesignations(activeMembers), [activeMembers]);
  const bloodGroups = useMemo(() => extractAvailableBloodGroups(activeMembers), [activeMembers]);

  const filteredMembers = useMemo(
    () =>
      filterAndSortMembers(activeMembers, {
        searchQuery,
        departmentId: selectedDepartment,
        designation: selectedDesignation,
        bloodGroup: selectedBloodGroup,
        sortBy,
      }),
    [activeMembers, searchQuery, selectedDepartment, selectedDesignation, selectedBloodGroup, sortBy]
  );

  const groupedByDept = useMemo(
    () => groupMembersByDepartment(filteredMembers, departments),
    [filteredMembers, departments]
  );

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedDepartment !== 'all' ||
    selectedDesignation !== 'all' ||
    selectedBloodGroup !== 'all';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedDepartment('all');
    setSelectedDesignation('all');
    setSelectedBloodGroup('all');
    setSortBy('sortOrder');
  };

  return (
    <section
      id="members"
      className="scroll-mt-24 sm:scroll-mt-28 py-12 sm:py-16 bg-white border-t border-slate-200/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading & Live Member Counter */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold text-emerald-800 tracking-wide mb-2">
              সাংগঠনিক কাঠামো ও ডিজিটাল পরিচয়পত্র
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              সদস্যদের তালিকা ও স্মার্ট আইডি কার্ড
            </h2>
            <p className="text-sm text-slate-600 mt-1.5">
              সংগঠনের অনুমোদিত সদস্যবৃন্দের কিউআর-যাচাইযোগ্য ডিজিটাল পরিচয়পত্র। কার্ডে ক্লিক করে বা কিউআর কোড স্ক্যান করে সরাসরি পরিচয়পত্র দেখুন।
            </p>
          </div>

          <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200/80 self-start md:self-auto">
            <Users className="w-5 h-5 text-emerald-800 shrink-0" />
            <div className="text-sm">
              <span className="text-slate-600">মোট সক্রিয় সদস্য: </span>
              <span className="font-display font-bold text-emerald-950 tabular-nums">
                {toBengaliDigits(activeMembers.length)} জন
              </span>
            </div>
          </div>
        </div>

        {/* Department Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-5">
          <button
            type="button"
            onClick={() => setSelectedDepartment('all')}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              selectedDepartment === 'all'
                ? 'bg-emerald-800 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            সকল বিভাগ ({toBengaliDigits(activeMembers.length)})
          </button>
          {departments.map((dept) => {
            const count = activeMembers.filter((m) => m.departmentId === dept.id).length;
            return (
              <button
                key={dept.id}
                type="button"
                onClick={() => setSelectedDepartment(dept.id)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  selectedDepartment === dept.id
                    ? 'bg-emerald-800 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {dept.name} ({toBengaliDigits(count)})
              </button>
            );
          })}
        </div>

        {/* Search, Filter & Sort Toolbar */}
        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
          <div className="lg:col-span-4 relative">
            <label htmlFor="member-search" className="sr-only">
              সদস্যের নাম দিয়ে খুঁজুন
            </label>
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="member-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="নাম, পদবি বা দায়িত্ব দিয়ে খুঁজুন..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div className="lg:col-span-3">
            <label htmlFor="designation-filter" className="sr-only">
              পদবি অনুযায়ী ফিল্টার
            </label>
            <div className="relative">
              <Filter className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                id="designation-filter"
                value={selectedDesignation}
                onChange={(e) => setSelectedDesignation(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              >
                <option value="all">সকল পদবি</option>
                {designations.map((des) => (
                  <option key={des} value={des}>
                    {des}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {bloodGroups.length > 0 && (
            <div className="lg:col-span-2">
              <label htmlFor="blood-filter" className="sr-only">
                রক্তের গ্রুপ অনুযায়ী ফিল্টার
              </label>
              <select
                id="blood-filter"
                value={selectedBloodGroup}
                onChange={(e) => setSelectedBloodGroup(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              >
                <option value="all">রক্তের গ্রুপ (সকল)</option>
                {bloodGroups.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div
            className={
              bloodGroups.length > 0
                ? 'lg:col-span-3 flex items-center gap-2'
                : 'lg:col-span-5 flex items-center gap-2'
            }
          >
            <label htmlFor="sort-members" className="sr-only">
              সদস্য তালিকা সাজান
            </label>
            <select
              id="sort-members"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as MemberSortOption)}
              className="flex-1 px-3 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            >
              <option value="sortOrder">সাজানোর ক্রম: নির্ধারিত ক্রম</option>
              <option value="nameAsc">নাম অনুযায়ী (ক–হ)</option>
              <option value="joinedDesc">সর্বশেষ যোগদান</option>
            </select>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-xs font-medium text-slate-700 whitespace-nowrap shrink-0"
              >
                রিসেট
              </button>
            )}
          </div>
        </div>

        {/* Loading, Empty, or Smart ID Card Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="rounded-2xl border border-slate-200 p-6 bg-slate-50/60 animate-pulse space-y-4"
              >
                <div className="flex items-center gap-4">
                  <div className="w-20 h-24 rounded-xl bg-slate-200" />
                  <div className="space-y-2 flex-1">
                    <div className="h-4 bg-slate-200 rounded w-3/4" />
                    <div className="h-3 bg-slate-200 rounded w-1/2" />
                  </div>
                </div>
                <div className="h-3 bg-slate-200 rounded w-full" />
              </div>
            ))}
          </div>
        ) : activeMembers.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-10 text-center max-w-2xl mx-auto">
            <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <Users className="w-7 h-7" />
            </div>
            <h3 className="font-display text-xl font-bold text-slate-900 mb-2">
              এখনো কোনো অনুমোদিত সদস্য যুক্ত করা হয়নি
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed mb-6">
              এই পোর্টালে কোনো কাল্পনিক বা মনগড়া সদস্যের তথ্য প্রদর্শন করা হয় না। অ্যাডমিন প্যানেল থেকে
              সদস্যদের প্রকৃত তথ্য যুক্ত করলে অথবা নতুন সদস্যের আবেদন অনুমোদিত হলে এখানে প্রদর্শিত হবে।
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onApplyClick}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold transition-colors"
              >
                <UserPlus className="w-4 h-4" />
                <span>সদস্য হওয়ার আবেদন করুন</span>
              </button>
              <button
                type="button"
                onClick={onAdminClick}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 text-sm font-semibold transition-colors"
              >
                <span>অ্যাডমিন প্যানেল থেকে যুক্ত করুন</span>
              </button>
            </div>
          </div>
        ) : filteredMembers.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-10 text-center">
            <p className="text-base font-medium text-slate-800 mb-2">
              আপনার অনুসন্ধান বা ফিল্টার অনুযায়ী কোনো সদস্য পাওয়া যায়নি।
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-2 px-4 py-2 rounded-lg bg-emerald-800 text-white text-sm font-medium hover:bg-emerald-900 transition-colors"
            >
              সব সদস্য দেখুন
            </button>
          </div>
        ) : selectedDepartment === 'all' && sortBy === 'sortOrder' && !hasActiveFilters ? (
          <div className="space-y-12">
            {groupedByDept.map((group) => (
              <div key={group.department.id}>
                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 mb-5 border-b border-slate-200">
                  <div>
                    <h3 className="font-display text-xl font-bold text-slate-900">
                      {group.department.name}
                    </h3>
                    {group.department.description && (
                      <p className="text-xs text-slate-600 mt-0.5">{group.department.description}</p>
                    )}
                  </div>
                  <span className="text-xs font-semibold text-emerald-800 tabular-nums">
                    সদস্য সংখ্যা: {toBengaliDigits(group.members.length)} জন
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {group.members.map((member) => (
                    <SmartIdCard
                      key={member.id}
                      member={member}
                      siteContent={siteContent}
                      variant="grid"
                      onOpenCard={onSelectMember}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMembers.map((member) => (
              <SmartIdCard
                key={member.id}
                member={member}
                siteContent={siteContent}
                variant="grid"
                onOpenCard={onSelectMember}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
