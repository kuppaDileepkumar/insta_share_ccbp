/* eslint-disable prettier/prettier */
/* eslint-disable react/no-unknown-property */
import './index.css'
import Cookies from 'js-cookie'
import {Component} from 'react'
import Loader from 'react-loader-spinner'
import SearchContext from '../../context/SearchContext'
import UserPostItem from '../UserPostItem'
import UserPostSearchItem from '../UserPostSearchItem'

const apiStatusConstants = {
  initial: 'INITIAL',
  success: 'SUCCESS',
  failure: 'FAILURE',
  inProgress: 'IN_PROGRESS',
}

class UserPosts extends Component {
  state = {
    apiStatus: apiStatusConstants.initial,
    postsData: [],
    searchPosts: [],
  }

  componentDidMount() {
    this.getUserPosts()
  }

  getUserPosts = async () => {
    this.setState({apiStatus: apiStatusConstants.inProgress})

    const jwtToken = Cookies.get('jwt_token')

    const apiUrl = `https://apis.ccbp.in/insta-share/posts`

    const options = {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${jwtToken}`,
      },
    }

    const response = await fetch(apiUrl, options)

    if (response.ok) {
      const data = await response.json()

      const updatedData = data.posts.map(eachPost => ({
        postId: eachPost.post_id,
        createdAt: eachPost.created_at,
        likesCount: eachPost.likes_count,
        comments: eachPost.comments,
        userId: eachPost.user_id,
        profilePic: eachPost.profile_pic,
        userName: eachPost.user_name,
        postCaption: eachPost.post_details.caption,
        postImage: eachPost.post_details.image_url,
        message: '',
      }))

      this.setState({
        postsData: updatedData,
        apiStatus: apiStatusConstants.success,
      })
    } else {
      this.setState({apiStatus: apiStatusConstants.failure})
    }
  }

  initiatePostLikeApi = async (postId, likeStatus) => {
    const {postsData, searchPosts} = this.state
    const jwtToken = Cookies.get('jwt_token')

    const apiUrl = `https://apis.ccbp.in/insta-share/posts/${postId}/like`

    const options = {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${jwtToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        like_status: likeStatus,
      }),
    }

    const response = await fetch(apiUrl, options)

    if (response.ok) {
      const data = await response.json()

      const updatePosts = list =>
        list.map(eachPost => {
          if (eachPost.postId === postId) {
            return {
              ...eachPost,
              message: data.message,
              likesCount: likeStatus
                ? eachPost.likesCount + 1
                : eachPost.likesCount - 1,
            }
          }
          return eachPost
        })

      this.setState({
        postsData: updatePosts(postsData),
        searchPosts: updatePosts(searchPosts),
      })
    }
  }

  renderLoadingView = () => (
    <div className="user-story-loader-container" testid="loader">
      <Loader type="TailSpin" color="#4094EF" height={50} width={50} />
    </div>
  )

  renderFailureView = retryFn => (
    <div className="failure_view_container">
      <img
        className="failure_img"
        src="https://res.cloudinary.com/dziwdneks/image/upload/v1675775097/alert-triangle_cyhzqu.png"
        alt="failure view"
      />
      <p className="failure_heading">Something went wrong. Please try again</p>
      <button type="button" className="failure-button" onClick={retryFn}>
        Try again
      </button>
    </div>
  )

  renderSuccessView = () => {
    const {postsData} = this.state

    return (
      <ul className="posts_list_container">
        {postsData.map(eachPost => (
          <UserPostItem
            key={eachPost.postId}
            eachPost={eachPost}
            initiatePostLikeApi={this.initiatePostLikeApi}
          />
        ))}
      </ul>
    )
  }

  renderSearchPosts = searchPosts => (
    <ul className="posts_list_container">
      <h1 className="searchResultsHeading">Search Results</h1>
      {searchPosts.map(eachPost => (
        <UserPostSearchItem
          key={eachPost.postId}
          eachPost={eachPost}
          initiateSearchPostLikeApi={this.initiatePostLikeApi}
        />
      ))}
    </ul>
  )

  render() {
    return (
      <SearchContext.Consumer>
        {value => {
          const {
            searchText,
            isSearchButtonClicked,
            setLoading,
            isFailure,
            searchPosts,
            retrySearchApi,
          } = value
          const {apiStatus} = this.state

          if (setLoading) {
            return this.renderLoadingView()
          }

          if (isFailure && isSearchButtonClicked) {
            return this.renderFailureView(retrySearchApi)
          }

          if (searchText !== '' && isSearchButtonClicked) {
            if (searchPosts.length === 0) {
              return (
                <div className="no-results-container">
                  <img
                    src="https://res.cloudinary.com/dziwdneks/image/upload/v1675513323/SearchNotFound_ntqrqa.png"
                    alt="search not found"
                    className="no-results-img"
                  />
                  <h1 className="no-results-heading">Search Not Found</h1>
                  <p className="no-results-para">
                    Try different keyword or search again
                  </p>
                </div>
              )
            }

            return this.renderSearchPosts(searchPosts)
          }

          switch (apiStatus) {
            case apiStatusConstants.inProgress:
              return this.renderLoadingView()

            case apiStatusConstants.failure:
              return this.renderFailureView(this.getUserPosts)

            case apiStatusConstants.success:
              return this.renderSuccessView()

            default:
              return null
          }
        }}
      </SearchContext.Consumer>
    )
  }
}

export default UserPosts
