import { useState, useEffect } from "react";
import { useAccount, usePublicClient, useWalletClient } from "wagmi";
import Head from "next/head";
import Link from "next/link";
import {
  FaUserPlus,
  FaUserMinus,
  FaSearch,
  FaUsers,
  FaUserCircle,
  FaGlobe,
  FaStar,
  FaCalendarAlt,
  FaSpinner,
  FaCompass,
  FaHeart,
  FaEye,
  FaCheck,
} from "react-icons/fa";
import { contractService } from "../lib/contract";
import { useUserProfile } from "../contexts/UserProfileContext";
import LoadingSpinner from "../components/UI/LoadingSpinner";
import { PAGINATION } from "../lib/constants";
import toast from "react-hot-toast";

export default function Users() {
  const { address, isConnected } = useAccount();
  const publicClient = usePublicClient();
  const { data: walletClient } = useWalletClient();
  const { userProfile } = useUserProfile();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [followingStates, setFollowingStates] = useState({});
  const [followLoading, setFollowLoading] = useState({});
  const [pagination, setPagination] = useState({
    offset: 0,
    limit: PAGINATION.usersPerPage,
    total: 0,
    hasMore: false,
  });

  // Fetch users
  const fetchUsers = async (reset = false) => {
    if (!publicClient) return;

    setLoading(true);
    try {
      const offset = reset ? 0 : pagination.offset;
      const result = await contractService.getAllUsers(
        publicClient,
        offset,
        pagination.limit
      );

      const newUsers = reset ? result.users : [...users, ...result.users];
      setUsers(newUsers);

      setPagination({
        offset: offset + result.users.length,
        limit: pagination.limit,
        total: result.total,
        hasMore: offset + result.users.length < result.total,
      });

      // Check following status for each user
      if (address && result.users.length > 0) {
        const followingChecks = {};
        for (const user of result.users) {
          if (user.owner.toLowerCase() !== address.toLowerCase()) {
            try {
              const isFollowing = await contractService.checkIsFollowing(
                publicClient,
                address,
                user.owner
              );
              followingChecks[user.owner] = isFollowing;
            } catch (error) {
              console.error("Error checking follow status:", error);
              followingChecks[user.owner] = false;
            }
          }
        }
        setFollowingStates((prev) => ({ ...prev, ...followingChecks }));
      }
    } catch (error) {
      console.error("Error fetching users:", error);
      toast.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers(true);
  }, [publicClient, address]);

  const handleFollow = async (userAddress) => {
    if (!walletClient || !address) {
      toast.error("Please connect your wallet");
      return;
    }

    setFollowLoading((prev) => ({ ...prev, [userAddress]: true }));

    try {
      const isCurrentlyFollowing = followingStates[userAddress];
      const result = isCurrentlyFollowing
        ? await contractService.unfollowUser(walletClient, userAddress)
        : await contractService.followUser(walletClient, userAddress);

      if (result.success) {
        setFollowingStates((prev) => ({
          ...prev,
          [userAddress]: !isCurrentlyFollowing,
        }));

        // Update user counts in the list
        setUsers((prev) =>
          prev.map((user) => {
            if (user.owner === userAddress) {
              return {
                ...user,
                followerCount: isCurrentlyFollowing
                  ? user.followerCount - 1
                  : user.followerCount + 1,
              };
            }
            return user;
          })
        );
      }
    } catch (error) {
      console.error("Error toggling follow:", error);
    } finally {
      setFollowLoading((prev) => ({ ...prev, [userAddress]: false }));
    }
  };

  const handleLoadMore = () => {
    if (!loading && pagination.hasMore) {
      fetchUsers(false);
    }
  };

  const filteredUsers = users.filter((user) => {
    // Safety checks for user properties
    if (!user || !user.name || !user.owner) {
      return false;
    }

    const searchLower = searchTerm.toLowerCase();
    return (
      user.name.toLowerCase().includes(searchLower) ||
      user.owner.toLowerCase().includes(searchLower)
    );
  });

  return (
    <>
      <Head>
        <title>Users - Chain Connect</title>
        <meta
          name="description"
          content="Discover and connect with users on SocialDApp"
        />
      </Head>

      <div className="min-h-screen bg-gray-50/50 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {/* Enhanced Header */}
          <div className="relative bg-gradient-to-br from-blue-50 via-purple-50 to-indigo-50 rounded-2xl p-6 shadow-sm border border-gray-100 overflow-hidden">
            <div className="relative z-10">
              <div className="flex items-center space-x-4 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 via-purple-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-md">
                  <FaCompass className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">
                    Discover Community
                  </h1>
                  <p className="text-sm text-gray-600 mt-1">
                    Connect with {pagination.total || "amazing"} members of the
                    Chain Connect ecosystem
                  </p>
                </div>
              </div>

              {/* Stats Bar */}
              <div className="flex items-center space-x-6 text-sm text-gray-600">
                <div className="flex items-center space-x-2">
                  <FaUsers className="h-4 w-4 text-blue-500" />
                  <span>{pagination.total} Total Users</span>
                </div>
                <div className="flex items-center space-x-2">
                  <FaGlobe className="h-4 w-4 text-green-500" />
                  <span>Decentralized Network</span>
                </div>
                <div className="flex items-center space-x-2">
                  <FaHeart className="h-4 w-4 text-red-500" />
                  <span>Growing Community</span>
                </div>
              </div>
            </div>
          </div>

          {/* Enhanced Search Bar */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
            <div className="relative group">
              <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4 group-focus-within:text-blue-500 transition-colors" />
              <input
                type="text"
                placeholder="Search by name, address, or discover new connections..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 text-gray-900 placeholder-gray-500"
              />
            </div>

            {searchTerm && (
              <div className="mt-3 flex items-center text-sm text-gray-600">
                <FaSearch className="h-3 w-3 mr-2" />
                <span>
                  Showing {filteredUsers.length} results for "{searchTerm}"
                </span>
              </div>
            )}
          </div>

          {/* Users Grid */}
          {loading && users.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl flex items-center justify-center mb-4 shadow-md">
                <LoadingSpinner size="lg" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Loading Community
              </h3>
              <p className="text-gray-600">
                Discovering amazing people for you...
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredUsers
                  .map((user) => {
                    // Additional safety check in render
                    if (!user || !user.owner || !user.name) {
                      return null;
                    }

                    const isCurrentUser =
                      address &&
                      user.owner.toLowerCase() === address.toLowerCase();
                    const isFollowing = followingStates[user.owner];
                    const isFollowLoading = followLoading[user.owner];

                    return (
                      <div
                        key={user.owner}
                        className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 transition-all duration-200 hover:shadow-md hover:border-gray-200 w-full"
                      >
                        {/* User Avatar & Status */}
                        <div className="text-center mb-4">
                          <Link href={`/profile/${user.owner}`}>
                            <div className="relative inline-block cursor-pointer">
                              <div className="h-16 w-16 bg-gradient-to-br from-blue-500 via-purple-500 to-indigo-600 rounded-xl flex items-center justify-center mx-auto mb-3 shadow-md hover:shadow-lg transition-shadow duration-200">
                                <span className="text-white text-xl font-bold">
                                  {user.name?.charAt(0)?.toUpperCase() || "?"}
                                </span>
                              </div>
                              <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white shadow-sm"></div>
                              {isCurrentUser && (
                                <div className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center border-2 border-white">
                                  <FaStar className="h-2.5 w-2.5 text-white" />
                                </div>
                              )}
                            </div>
                          </Link>

                          <Link href={`/profile/${user.owner}`}>
                            <h3 className="text-lg font-semibold text-gray-900 hover:text-blue-600 transition-colors cursor-pointer mb-1 truncate">
                              {user.name || "Unknown User"}
                            </h3>
                          </Link>

                          <p className="text-xs text-gray-500 font-mono bg-gray-50 px-2 py-1 rounded-md border border-gray-100 inline-block">
                            {user.owner?.slice(0, 6)}...{user.owner?.slice(-4)}
                          </p>
                        </div>

                        {/* Enhanced User Stats */}
                        <div className="grid grid-cols-3 gap-2 mb-4">
                          <div className="text-center p-2 bg-blue-50 rounded-lg border border-blue-100">
                            <p className="text-lg font-bold text-blue-600">
                              {user.postCount || 0}
                            </p>
                            <p className="text-xs font-medium text-blue-700">
                              Posts
                            </p>
                          </div>
                          <div className="text-center p-2 bg-purple-50 rounded-lg border border-purple-100">
                            <p className="text-lg font-bold text-purple-600">
                              {user.followerCount || 0}
                            </p>
                            <p className="text-xs font-medium text-purple-700">
                              Followers
                            </p>
                          </div>
                          <div className="text-center p-2 bg-green-50 rounded-lg border border-green-100">
                            <p className="text-lg font-bold text-green-600">
                              {user.followingCount || 0}
                            </p>
                            <p className="text-xs font-medium text-green-700">
                              Following
                            </p>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="space-y-2">
                          <Link
                            href={`/profile/${user.owner}`}
                            className="w-full inline-flex items-center justify-center px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100 hover:text-gray-900 transition-all duration-200"
                          >
                            <FaEye className="mr-2 h-3 w-3" />
                            View Profile
                          </Link>

                          {!isCurrentUser &&
                            isConnected &&
                            userProfile?.exists && (
                              <button
                                onClick={() => handleFollow(user.owner)}
                                disabled={isFollowLoading}
                                className={`w-full inline-flex items-center justify-center px-3 py-2 border border-transparent rounded-lg text-sm font-medium transition-all duration-200 ${
                                  isFollowing
                                    ? "text-white bg-red-500 hover:bg-red-600"
                                    : "text-white bg-blue-600 hover:bg-blue-700"
                                } disabled:opacity-50 disabled:cursor-not-allowed`}
                              >
                                {isFollowLoading ? (
                                  <FaSpinner className="animate-spin h-3 w-3 mr-2" />
                                ) : isFollowing ? (
                                  <FaUserMinus className="mr-2 h-3 w-3" />
                                ) : (
                                  <FaUserPlus className="mr-2 h-3 w-3" />
                                )}
                                {isFollowing ? "Unfollow" : "Follow"}
                              </button>
                            )}

                          {isCurrentUser && (
                            <div className="w-full inline-flex items-center justify-center px-3 py-2 bg-yellow-50 border border-yellow-200 rounded-lg text-sm font-medium text-yellow-800">
                              <FaStar className="mr-2 h-3 w-3" />
                              This is you!
                            </div>
                          )}
                        </div>

                        {/* Join Date */}
                        <div className="mt-4 pt-4 border-t border-gray-100 px-2">
                          <div className="flex items-center justify-center text-xs text-gray-500 space-x-1">
                            <FaCalendarAlt className="h-3 w-3" />
                            <span>
                              Joined{" "}
                              {user.timeCreated
                                ? new Date(
                                    user.timeCreated * 1000
                                  ).toLocaleDateString()
                                : "Unknown"}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })
                  .filter(Boolean)}{" "}
                {/* Remove any null entries */}
              </div>

              {/* Load More Button */}
              {pagination.hasMore && !loading && (
                <div className="text-center py-6">
                  <button
                    onClick={handleLoadMore}
                    className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-sm hover:shadow-md"
                  >
                    <FaUsers className="mr-2 h-4 w-4" />
                    Discover More People
                  </button>
                </div>
              )}

              {/* Loading More */}
              {loading && users.length > 0 && (
                <div className="text-center py-6">
                  <div className="inline-flex items-center space-x-3 px-4 py-2 bg-white rounded-lg border border-gray-100">
                    <LoadingSpinner size="sm" />
                    <span className="text-gray-600 font-medium">
                      Loading more amazing people...
                    </span>
                  </div>
                </div>
              )}

              {/* No Users Found */}
              {filteredUsers.length === 0 && !loading && (
                <div className="text-center py-16">
                  <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-100 max-w-md mx-auto">
                    <div className="w-16 h-16 bg-gray-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                      <FaUsers className="h-8 w-8 text-gray-400" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">
                      {searchTerm ? "No matches found" : "No users yet"}
                    </h3>
                    <p className="text-gray-600 leading-relaxed">
                      {searchTerm
                        ? "Try different search terms or browse all users"
                        : "Be the first to join this amazing community!"}
                    </p>
                    {searchTerm && (
                      <button
                        onClick={() => setSearchTerm("")}
                        className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Clear Search
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* End Message */}
              {!pagination.hasMore && filteredUsers.length > 0 && !loading && (
                <div className="text-center py-6">
                  <div className="inline-flex items-center space-x-2 px-4 py-2 bg-green-50 border border-green-200 rounded-lg">
                    <FaCheck className="h-3 w-3 text-green-600" />
                    <span className="text-green-800 font-medium">
                      You've discovered everyone!
                    </span>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Enhanced Connect Wallet Prompt */}
          {!isConnected && (
            <div className="bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 border border-blue-200 rounded-xl p-8 shadow-sm mx-4 sm:mx-0">
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-md">
                  <FaUserCircle className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-blue-900 mb-2">
                  Join the Community
                </h3>
                <p className="text-blue-700 leading-relaxed max-w-md mx-auto mb-4">
                  Connect your wallet to follow users, create posts, and become
                  part of the decentralized social revolution
                </p>
                <div className="flex items-center justify-center space-x-6 text-sm text-blue-600">
                  <div className="flex items-center space-x-2">
                    <FaUsers className="h-4 w-4" />
                    <span>Follow Users</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <FaHeart className="h-4 w-4" />
                    <span>Like Posts</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <FaGlobe className="h-4 w-4" />
                    <span>Decentralized</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}