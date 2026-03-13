/* eslint-disable react/no-unknown-property */
import {Link} from 'react-router-dom'
import {useState} from 'react'
import {BsHeart} from 'react-icons/bs'
import {BiShareAlt} from 'react-icons/bi'
import {FaRegComment} from 'react-icons/fa'
import {FcLike} from 'react-icons/fc'
import './index.css'

const UserPostSearchItem = props => {
  const {eachPost, initiateSearchPostLikeApi} = props

  const {
    comments,
    postId,
    likesCount,
    profilePic,
    userName,
    userId,
    postImage,
    postCaption,
    createdAt,
  } = eachPost

  const [isLiked, setIsLiked] = useState(false)
  const [likes, setLikes] = useState(likesCount)

  const onClickLike = () => {
    initiateSearchPostLikeApi(postId, true)
    setIsLiked(true)
    setLikes(prev => prev + 1)
  }

  const onClickUnlike = () => {
    initiateSearchPostLikeApi(postId, false)
    setIsLiked(false)
    setLikes(prev => prev - 1)
  }

  return (
    <li className="post_item_container">
      <div className="profile_div">
        <img
          src={profilePic}
          alt="post author profile"
          className="profile_pic"
        />
        <Link to={`/users/${userId}`}>
          <h1 className="profileName">{userName}</h1>
        </Link>
      </div>

      <img src={postImage} alt="post" className="postImage" />

      <div className="social_div">
        {isLiked ? (
          <button
            type="button"
            testid="unLikeIcon"
            className="icon_button"
            onClick={onClickUnlike}
          >
            <FcLike className="likeIcon" />
          </button>
        ) : (
          <button
            type="button"
            testid="likeIcon"
            className="icon_button"
            onClick={onClickLike}
          >
            <BsHeart className="icon" />
          </button>
        )}

        <button testid="commentIcon" type="button" className="icon_button">
          <FaRegComment className="icon" />
        </button>

        <button testid="shareIcon" type="button" className="icon_button">
          <BiShareAlt className="icon" />
        </button>
      </div>

      <p className="likes">{likes} likes</p>
      <p className="caption">{postCaption}</p>

      <ul className="comments_container">
        {comments.map(eachComment => (
          <li key={eachComment.user_id} className="comment_item">
            <Link to={`/users/${eachComment.user_id}`}>
              <span className="commentUSerName">{eachComment.user_name}</span>
            </Link>
            <p className="comment">{eachComment.comment}</p>
          </li>
        ))}
      </ul>

      <p className="createdAt">{createdAt}</p>
    </li>
  )
}

export default UserPostSearchItem
